#!/usr/bin/env python3
"""Offline TTG FastTrack batch preflight. Not a production release approval."""
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
FORM = "https://formspree.io/f/mvzeapzd"
SITE = "https://freereliableappliancepickup.com/"
REQUIRED = ("name", "phone", "address", "city", "state", "zip", "appliance",
            "condition", "floor", "stairs", "photos_available", "access", "message")


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = 0
        self.form_depth = 0
        self.forms, self.fields, self.images = [], {}, []
        self.robots, self.canonicals, self.scripts = [], [], []
        self.state_options = []
        self.in_state = False

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        if tag == "h1":
            self.h1 += 1
        if tag == "meta" and (a.get("name") or "").lower() == "robots":
            self.robots.append(a.get("content", ""))
        if tag == "link" and "canonical" in (a.get("rel") or "").lower().split():
            self.canonicals.append(a.get("href"))
        if tag == "img":
            self.images.append(a)
        if tag == "script" and a.get("src"):
            self.scripts.append(a["src"])
        if tag == "form":
            self.forms.append(a)
            self.form_depth += 1
        if tag == "select" and self.form_depth and a.get("name") == "state":
            self.in_state = True
        if tag == "option" and self.in_state:
            self.state_options.append(a.get("value"))
        if self.form_depth and tag in {"input", "select", "textarea"} and a.get("name"):
            self.fields.setdefault(a["name"], []).append(a)

    def handle_endtag(self, tag):
        if tag == "select":
            self.in_state = False
        if tag == "form" and self.form_depth:
            self.form_depth -= 1
            self.in_state = False



def has_affirmative_pickup_guarantee(html):
    """Detect unconditional free-pickup copy, not explicit negated disclaimers."""
    forms = (
        r"\bguaranteed\s+free\s+pickup\b",
        r"\bfree\s+pickup\s+is\s+guaranteed\b",
    )
    for pattern in forms:
        for match in re.finditer(pattern, html, flags=re.IGNORECASE):
            # Inspect only this sentence/element; earlier disclaimer sentences
            # must not excuse a later affirmative promise.
            prefix = html[max(0, match.start() - 140):match.start()]
            clause = re.split(r"[.!?;<>]", prefix)[-1]
            if not re.search(r"\b(?:no|not|never|without|cannot|can't|isn't|aren't)\b",
                             clause, flags=re.IGNORECASE):
                return True
    return False


TUCSON_INDEX_PATHS = frozenset({
    "tucson-az-appliance-pickup/index.html",
    "tucson-az-washer-dryer-pickup/index.html",
})


def approved_index_paths(root, code):
    """Fail closed except the separately owner-authorized two-page Tucson release."""
    if code != "AZ":
        return set()
    ledger_path = root / "data/ttg-release-readiness/AZ.json"
    if not ledger_path.is_file():
        return set()
    record = json.loads(ledger_path.read_text(encoding="utf-8"))
    if "scoped_index_activation" not in record:
        return set()
    scope = record["scoped_index_activation"]
    approval = scope["owner_approval"]
    operator = scope["operator_confirmation"]
    receipt = scope["form_receipt"]
    coverage = record["owner_coverage_confirmation"]
    evidence = record["observed_delivery_evidence"]["browser_to_inbox_qa"]
    paths = scope["paths"]
    zips = operator["zip_codes"]
    if not (
        record["state_code"] == scope["state_code"] == "AZ"
        and scope["city_slug"] == "tucson"
        and isinstance(paths, list) and len(paths) == 2
        and set(paths) == TUCSON_INDEX_PATHS
        and approval["approved"] is True
        and approval["approved_on"] == "2026-12-17"
        and isinstance(approval["reference"], str) and approval["reference"].strip()
        and operator["basis"] == "owner-attested existing Tucson partner"
        and operator["confirmed_on"] == "2026-12-17"
        and isinstance(zips, list) and len(zips) == len(set(zips)) == 36
        and all(isinstance(z, str) and re.fullmatch(r"\d{5}", z) for z in zips)
        and zips == coverage["accepted_request_zips"]
        and set(zips) == set("85614 85622 85629 85641 85653 85658 85701 85704 85705 85706 85710 85711 85712 85713 85714 85715 85716 85718 85719 85730 85735 85736 85737 85739 85741 85742 85743 85745 85746 85747 85748 85749 85750 85755 85756 85757".split())
        and operator["radius_miles"] == coverage["radius_miles"] == 45
        and operator["manual_coordination"] is True
        and operator["automatic_dispatch"] is False
        and isinstance(operator["pickup_terms"], str) and operator["pickup_terms"].strip()
        and receipt["verified"] is True
        and receipt["verified_on"] == evidence["observed_on"] == "2026-12-17"
        and receipt["qa_pr"] == evidence["qa_pr"] == 1835
        and receipt["receipt_utc"] == evidence["received_utc"] == "2026-12-17T23:12:26Z"
        and record["form_receipt"]["verified"] is False
        and record["owner_release_approval"]["approved"] is False
        and record["verified_cities"] == []
    ):
        raise ValueError("Invalid scoped Tucson indexing authorization")
    return set(paths)


def check_page(path, root, code, index_approved=False):
    failures = []
    parsed = Page()
    html = path.read_text(encoding="utf-8")
    parsed.feed(html)
    slug = path.parent.name
    if parsed.h1 != 1:
        failures.append("expected exactly one H1")
    if parsed.canonicals != [SITE + slug + "/"]:
        failures.append("missing or incorrect self-canonical")
    directives = set()
    if len(parsed.robots) == 1:
        directives = {v.strip().lower() for v in parsed.robots[0].split(",")}
    if index_approved:
        if directives != {"index", "follow", "max-image-preview:large", "max-snippet:-1", "max-video-preview:-1"}:
            failures.append("approved Tucson page must have the exact index/follow directives")
    elif not {"noindex", "follow"} <= directives or {"index", "nofollow"} & directives:
        failures.append("unverified pickup page must be noindex, follow")
    if len(parsed.forms) != 1 or parsed.forms[0].get("action") != FORM or (
        parsed.forms[0].get("method") or ""
    ).lower() != "post":
        failures.append("expected one POST to the established Formspree endpoint")
    if "/assets/customer-routing.js" not in parsed.scripts:
        failures.append("missing customer routing script")
    # Tucson and Pima County static request forms retain floor and stairs.
    simplified_access = code == "AZ" and slug in {
        "tucson-az-appliance-pickup",
        "tucson-az-washer-dryer-pickup",
        "tucson-az-refrigerator-pickup",
        "tucson-az-stove-oven-pickup",
        "tucson-az-freezer-pickup",
        "pima-county-az-appliance-pickup",
        "pima-county-az-washer-dryer-pickup",
        "maricopa-county-az-appliance-pickup",
        "maricopa-county-az-washer-dryer-pickup",
        "pinal-county-az-appliance-pickup",
        "pinal-county-az-washer-dryer-pickup",
    }
    if simplified_access and parsed.fields.get("access"):
        failures.append("redundant loading access field must be absent")
    if simplified_access and "<label class=\"wide\">If free pickup is unavailable, would you consider paying a pickup fee? (Optional)<select name=\"paid_option\"><option value=\"\">Select (optional)</option><option value=\"quote_only\">Yes</option><option value=\"free_only\">No</option></select></label>" not in html:
        failures.append("simple optional Yes/No pickup fee question is missing")
    for name in REQUIRED:
        if simplified_access and name == "access":
            continue
        fields = parsed.fields.get(name, [])
        if len(fields) != 1 or "required" not in fields[0]:
            failures.append("missing, duplicate or optional required input: " + name)
    if parsed.state_options != ["", code]:
        failures.append("pickup state options must be blank and " + code)
    sources = parsed.fields.get("source_page", [])
    if len(sources) != 1 or sources[0].get("value") != slug:
        failures.append("source_page must match directory slug")
    if not parsed.fields.get("paid_option"):
        failures.append("missing separate optional paid quote preference")
    if "/privacy/" not in html:
        failures.append("missing first-party privacy disclosure link")
    # The shared business logo is branding, not the page\x27s appliance photo.
    # Require one appliance photo while still validating both image assets below.
    appliance_images = [img for img in parsed.images
                        if "site-brand-logo" not in (img.get("class") or "").split()
                        and img.get("src") != "/assets/brand/free-reliable-appliance-pickup-logo-236.webp"]
    if len(appliance_images) != 1:
        failures.append("expected one actual appliance image element")
    for img in parsed.images:
        src = img.get("src") or ""
        if len((img.get("alt") or "").strip()) < 15:
            failures.append("image needs meaningful alt text")
        url = urlsplit(src)
        if url.scheme or url.netloc or not src.startswith("/"):
            failures.append("image must have a local absolute path")
        else:
            photo = (root / url.path.lstrip("/")).resolve()
            if not photo.is_relative_to(root.resolve()) or not photo.is_file():
                failures.append("image asset does not exist: " + src)
    if has_affirmative_pickup_guarantee(html):
        failures.append("unsupported affirmative guaranteed pickup claim")
    return failures


def check_manifest(path, root=ROOT):
    problems = []
    try:
        batch = json.loads(path.read_text(encoding="utf-8"))
        code, pages = batch["state_code"], batch["pages"]
    except (OSError, UnicodeError, ValueError, KeyError, TypeError) as exc:
        return [f"{path}: invalid batch manifest: {exc}"]
    if not isinstance(code, str) or not re.fullmatch(r"[A-Z]{2}", code):
        return [f"{path}: state_code must be two uppercase letters"]
    if path.stem != code:
        problems.append("manifest must be named STATE.json")
    if batch.get("mode") != "request-only":
        problems.append("only request-only staging supported; activation requires approval")
    state_slug = ""
    try:
        routing = json.loads((root / "data/market-routing.json").read_text(encoding="utf-8"))
        rows = [row for row in routing["state_defaults"] if row["state_code"] == code]
        if len(rows) != 1:
            problems.append("expected exactly one routing default")
        else:
            state_slug = rows[0].get("state", "").strip().lower().replace(" ", "-") + "-appliance-pickup"
            if rows[0]["status"] not in {"request-only", "partner-recruiting"}:
                problems.append("routing changed: independently verify coverage")
    except (OSError, ValueError, KeyError, TypeError) as exc:
        problems.append(f"unable to check market routing: {exc}")
    if not isinstance(pages, list) or not pages:
        return [f"{path}: pages must be a nonempty list", *problems]
    try:
        index_paths = approved_index_paths(root, code)
        if index_paths:
            if not index_paths <= set(pages):
                problems.append("approved Tucson index paths missing from manifest")
            sitemap = (root / "sitemap.xml").read_text(encoding="utf-8")
            for raw in pages:
                if not isinstance(raw, str):
                    continue
                loc = "<loc>" + SITE + raw.removesuffix("index.html") + "</loc>"
                if sitemap.count(loc) != (1 if raw in index_paths else 0):
                    problems.append("unexpected sitemap membership: " + raw)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        index_paths = set()
        problems.append("scoped activation rejected: " + str(exc))
    seen = set()
    for raw in pages:
        if not isinstance(raw, str) or raw in seen:
            problems.append("page paths must be unique strings")
            continue
        seen.add(raw)
        rel = Path(raw)
        if rel.is_absolute() or ".." in rel.parts or rel.name != "index.html":
            problems.append("unsafe page path: " + raw)
            continue
        slug = rel.parent.name
        intents = ("appliance", "washer-dryer", "refrigerator", "freezer",
                   "stove-oven", "stove", "washer", "dryer")
        valid_city = any(slug.endswith(f"-{code.lower()}-{intent}-pickup")
                         and len(slug) > len(f"-{code.lower()}-{intent}-pickup")
                         for intent in intents)
        if slug != state_slug and not valid_city:
            problems.append("wrong state-coded pickup directory: " + raw)
            continue
        page = (root / rel).resolve()
        if not page.is_relative_to(root.resolve()) or not page.is_file():
            problems.append("page missing from checkout: " + raw)
            continue
        try:
            problems.extend(f"{raw}: {e}" for e in check_page(page, root, code, index_approved=raw in index_paths))
        except (OSError, UnicodeError, ValueError) as exc:
            problems.append(f"{raw}: unable to inspect HTML: {exc}")
    return [f"{path}: {p}" for p in problems]


def main():
    manifests = sorted((ROOT / "data/ttg-state-batches").glob("*.json"))
    if not manifests:
        print("No TTG state manifest in this checkout. QA engine only; NO pages approved.")
        return 0
    problems = [error for manifest in manifests for error in check_manifest(manifest)]
    print(f"TTG batch preflight: {len(manifests)} manifests, {len(problems)} errors; NOT an approval.")
    for error in problems:
        print(error, file=sys.stderr)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
