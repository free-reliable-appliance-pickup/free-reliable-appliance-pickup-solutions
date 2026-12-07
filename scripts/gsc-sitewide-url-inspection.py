#!/usr/bin/env python3
"""Read-only Google index inspection, independent of search performance."""
import argparse
import csv
import json
import os
from pathlib import Path
import sys
import time
import unittest
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

SITE = "https://freereliableappliancepickup.com/"
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
ENDPOINT = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect"
PRIORITY = ("fontana", "rancho-cucamonga", "ontario", "upland", "riverside",
            "san-bernardino", "los-angeles", "west-covina", "fresno", "sacramento",
            "phoenix", "portland", "salem", "denver", "las-vegas", "vancouver-wa")
FIELDS = ("url", "status", "verdict", "coverage_state", "robots_txt_state",
          "indexing_state", "page_fetch_state", "last_crawl_time", "user_canonical",
          "google_canonical", "canonical_relationship")

def inventory(path):
    root = ET.parse(path).getroot()
    if root.tag != NS + "urlset":
        raise ValueError("Expected a sitemap URL set")
    urls = []
    for element in root.findall(NS + "url/" + NS + "loc"):
        url = (element.text or "").strip()
        p = urlsplit(url)
        if p.scheme != "https" or p.netloc != "freereliableappliancepickup.com" or p.query or p.fragment:
            raise ValueError("Unexpected sitemap URL: " + url)
        urls.append(url)
    if not urls or len(set(urls)) != len(urls):
        raise ValueError("Empty or duplicate sitemap inventory")
    return urls

def ordered_inventory(urls):
    preferred = [SITE]
    for city in PRIORITY:
        preferred.extend(SITE + city + suffix + "/" for suffix in
                         ("-appliance-pickup", "-washer-dryer-pickup"))
    available = set(urls)
    first = [url for url in preferred if url in available]
    return first + sorted(available - set(first))

def result_row(url, payload):
    index = payload.get("inspectionResult", {}).get("indexStatusResult")
    if not isinstance(index, dict) or index.get("verdict") not in {"PASS", "FAIL", "NEUTRAL", "PARTIAL"}:
        return {"url": url, "status": "missing_index_status",
                "canonical_relationship": "unknown"}
    google = index.get("googleCanonical", "")
    user = index.get("userCanonical", "")
    return {"url": url, "status": "ok", "verdict": index.get("verdict", ""),
            "coverage_state": index.get("coverageState", ""),
            "robots_txt_state": index.get("robotsTxtState", ""),
            "indexing_state": index.get("indexingState", ""),
            "page_fetch_state": index.get("pageFetchState", ""),
            "last_crawl_time": index.get("lastCrawlTime", ""),
            "user_canonical": user, "google_canonical": google,
            "canonical_relationship": ("unknown" if not google else
                                       "self" if google == url else "other")}

def inspect(args):
    from google.oauth2 import service_account
    from google.auth.transport.requests import AuthorizedSession
    raw = os.environ.get("GSC_SERVICE_ACCOUNT_JSON", "").strip()
    if not raw:
        print("BLOCKED: GSC_SERVICE_ACCOUNT_JSON is not configured.", file=sys.stderr)
        return 2
    if args.property not in (SITE, "sc-domain:freereliableappliancepickup.com"):
        raise ValueError("Unexpected Search Console property")
    urls = ordered_inventory(inventory(args.sitemap))
    if not 1 <= args.limit <= 100 or not 0 <= args.offset < len(urls):
        raise ValueError("Invalid batch: offset must exist and limit must be 1–100")
    batch = urls[args.offset:args.offset + args.limit]
    creds = service_account.Credentials.from_service_account_info(
        json.loads(raw), scopes=["https://www.googleapis.com/auth/webmasters.readonly"])
    failures = 0
    processed = 0
    with AuthorizedSession(creds) as session, Path(args.output).open(
            "w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDS)
        writer.writeheader()
        for url in batch:
            stop = False
            try:
                response = session.post(ENDPOINT, json={"inspectionUrl": url,
                    "siteUrl": args.property, "languageCode": "en-US"}, timeout=30)
                if response.status_code != 200:
                    row = {"url": url, "status": "http_" + str(response.status_code)}
                    stop = response.status_code in (401, 403, 429)
                else:
                    row = result_row(url, response.json())
            except (ValueError, OSError):
                row = {"url": url, "status": "response_error"}
                stop = True
            if row["status"] != "ok":
                failures += 1
            writer.writerow(row)
            handle.flush()
            processed += 1
            if stop:
                break
            time.sleep(0.25)
    print(f"Inspected {processed}/{len(batch)} requested URLs; {failures} failed; "
          f"sitemap inventory {len(urls)}; offset {args.offset}.")
    if failures or processed != len(batch):
        print("INCOMPLETE: inspect artifact statuses before drawing conclusions.", file=sys.stderr)
        return 2
    return 0

class Tests(unittest.TestCase):
    def test_self_and_other_and_unknown(self):
        url = SITE + "fontana-appliance-pickup/"
        def row(canonical):
            return result_row(url, {"inspectionResult": {"indexStatusResult":
                {"verdict": "PASS", "googleCanonical": canonical}}})
        self.assertEqual(row(url)["canonical_relationship"], "self")
        self.assertEqual(row(SITE)["canonical_relationship"], "other")
        self.assertEqual(row("")["canonical_relationship"], "unknown")
        self.assertEqual(result_row(url, {})["status"], "missing_index_status")
        for verdict in ("VERDICT_UNSPECIFIED", "UNRECOGNIZED", None):
            result = result_row(url, {"inspectionResult": {"indexStatusResult": {"verdict": verdict}}})
            self.assertEqual(result["status"], "missing_index_status")

    def test_priority_order_no_new_urls(self):
        urls = [SITE + "z/", SITE + "fontana-appliance-pickup/", SITE]
        self.assertEqual(ordered_inventory(urls), [urls[2], urls[1], urls[0]])

    def test_index_failure_preserved(self):
        row = result_row(SITE, {"inspectionResult": {"indexStatusResult":
            {"verdict": "FAIL", "coverageState": "Crawled - currently not indexed"}}})
        self.assertEqual(row["verdict"], "FAIL")
        self.assertEqual(row["coverage_state"], "Crawled - currently not indexed")
        self.assertEqual(row["canonical_relationship"], "unknown")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--sitemap", default="sitemap.xml")
    parser.add_argument("--property", default=SITE)
    parser.add_argument("--offset", type=int, default=0)
    parser.add_argument("--limit", type=int, default=40)
    parser.add_argument("--output", default="gsc-url-inspection.csv")
    args = parser.parse_args()
    if args.self_test:
        unittest.main(argv=[sys.argv[0]])
    else:
        sys.exit(inspect(args))
