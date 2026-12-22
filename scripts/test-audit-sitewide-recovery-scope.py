#!/usr/bin/env python3
"""Regression check for root and nested audit URL resolution."""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    scripts = root / "scripts"
    scripts.mkdir()
    audit = scripts / "audit-sitewide-recovery.py"
    shutil.copyfile(Path(__file__).with_name(audit.name), audit)
    host = "https://freereliableappliancepickup.com"
    paths = ["", "city-appliance-pickup", "partners/resources/guide"]
    for i, path in enumerate(paths):
        directory = root / path
        directory.mkdir(parents=True, exist_ok=True)
        url = host + "/" + (path + "/" if path else "")
        (directory / "index.html").write_text(
            f'<html><head><title>Page {i}</title><meta name="description" content="Page {i} description"><link rel="canonical" href="{url}"></head><body><h1>Page {i}</h1></body></html>',
            encoding="utf-8")
    ignored = root / ".git" / "ignored"
    ignored.mkdir(parents=True)
    (ignored / "index.html").write_text("ignored", encoding="utf-8")
    (root / "sitemap.xml").write_text(
        "<urlset>" + "".join("<url><loc>" + host + "/" + (p + "/" if p else "") + "</loc></url>" for p in paths) + "</urlset>",
        encoding="utf-8")
    subprocess.run([sys.executable, str(audit)], check=True, capture_output=True, text=True)
    report = json.loads((root / "reports/sitewide-recovery-audit.json").read_text())
    assert report["totals"]["pagesScanned"] == 3, report["totals"]
    assert report["totals"]["sourceIndexable"] == 3
    assert report["totals"]["listedInPrimarySitemap"] == 3
    assert {p["page"] for p in report["pages"]} == {"/", "/city-appliance-pickup/", "/partners/resources/guide/"}
    assert not report["problemCounts"].get("canonical_missing_or_not_self")
    print("Root and nested audit scope regression passed")
