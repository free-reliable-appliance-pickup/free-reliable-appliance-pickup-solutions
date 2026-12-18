#!/usr/bin/env python3
from pathlib import Path
from html import unescape
from urllib.parse import urlsplit, urlunsplit
import re
import xml.etree.ElementTree as ET

BASE = "https://freereliableappliancepickup.com"
ROOT = Path(__file__).resolve().parents[1]

lists = [
    ROOT / "data" / "california-seo-model-pages.txt",
    ROOT / "data" / "california-washer-dryer-seo-model-pages.txt",
    # Include the full audited/indexable service-area set so real appliance
    # photos on nationwide, state, regional and local pages are discoverable.
    ROOT / "data" / "approved-indexable-locations.txt",
]
extra = [
    # Explicit top-level landing pages, not captured by the location slug lists.
    "free-washer-pickup",
    "refrigerator-pickup",
    "freezer-pickup",
    "stove-oven-pickup",
    "washer-dryer-pickup",
    "appliance-pickup-checklist",
    "free-pickup-qualification",
    "how-appliance-pickup-works",
    "about",
    "denver-appliance-pickup",
    "aurora-appliance-pickup",
    "portland-appliance-pickup",
    "salem-appliance-pickup",
    # Salem appliance-specific pages must remain in the generated image sitemap.
    "salem-refrigerator-freezer-pickup",
    "salem-stove-pickup",
    "oregon-appliance-pickup",
    "colorado-appliance-pickup",
    "old-appliance-disposal-options",
    "landlord-property-manager-appliance-pickup",
    "high-desert-rv-appliance-pickup",
    "antelope-valley-rv-appliance-pickup",
    # Rancho Cucamonga gold-model specialty pages use real local appliance images.
    "rancho-cucamonga-refrigerator-pickup",
    "rancho-cucamonga-freezer-pickup",
    "rancho-cucamonga-stove-oven-pickup",
    # Indexable Fresno specialty pages were omitted from the image sitemap.
    "fresno-refrigerator-pickup",
    "fresno-freezer-pickup",
    "fresno-stove-oven-pickup",
    # Nationwide service directory: use its visible multi-appliance garage hero.
    "service-areas",
    # Existing indexable California laundry pages with verified real washer/dryer
    # hero images. Keep in generator so image sitemap stays reproducible in CI.
    "chula-vista-washer-dryer-pickup",
    "santee-washer-dryer-pickup",
    "oceanside-washer-dryer-pickup",
    "carlsbad-washer-dryer-pickup",
    "encinitas-washer-dryer-pickup",
    "poway-washer-dryer-pickup",
    "sacramento-metro-washer-dryer-pickup",
    # Verified indexable California specialty pages; match visible hero images.
    "fontana-refrigerator-pickup",
    "fontana-freezer-pickup",
    "fontana-stove-oven-pickup",
    "san-bernardino-refrigerator-pickup",
    "ontario-refrigerator-pickup",
    "riverside-refrigerator-pickup",
    # Verified priority California specialty pages from the web sitemap.
    "san-bernardino-freezer-pickup",
    "san-bernardino-stove-oven-pickup",
    "ontario-freezer-pickup",
    "ontario-stove-oven-pickup",
    "riverside-freezer-pickup",
    "riverside-stove-oven-pickup",
    "pasadena-refrigerator-pickup",
    "west-covina-refrigerator-pickup",
    "anaheim-refrigerator-pickup",
    "irvine-refrigerator-pickup",
    # Verified existing California and nationwide appliance photo pages.
    "arcadia-refrigerator-pickup",
    "costa-mesa-refrigerator-pickup",
    "huntington-beach-refrigerator-pickup",
    "stockton-refrigerator-pickup",
    "stockton-stove-oven-pickup",
    "baldwin-park-refrigerator-pickup",
    "bellflower-refrigerator-pickup",
    "southern-california-freezer-pickup",
    "southern-california-stove-oven-pickup",
    "rowland-heights-refrigerator-pickup",
    "whittier-refrigerator-pickup",
    "sacramento-refrigerator-pickup",
    "santa-ana-refrigerator-pickup",
    "sacramento-metro-appliance-pickup",
    "sacramento-county-appliance-pickup",
    "fresno-county-appliance-pickup",
    "nationwide-appliance-pickup",
    "nationwide-washer-dryer-pickup",
    "pomona-refrigerator-pickup",
    "pomona-freezer-pickup",
    "pomona-stove-oven-pickup",
    "southern-california-refrigerator-pickup",
    # Restored visible laundry heroes on existing Coachella Valley pages.
    "coachella-valley-washer-dryer-pickup",
    "bermuda-dunes-washer-dryer-pickup",
    "pga-west-washer-dryer-pickup",
    "thousand-palms-washer-dryer-pickup",
    # Existing indexable Eugene/Springfield specialty pages with visible real appliance photos.
    "eugene-washer-dryer-pickup",
    "eugene-refrigerator-pickup",
    "eugene-stove-pickup",
    "springfield-washer-dryer-pickup",
    "springfield-refrigerator-pickup",
    "springfield-stove-pickup",
    # Existing indexable Tucson laundry page with owner-requested set photo.
    "tucson-az-washer-dryer-pickup",
    # Existing indexable Phoenix Valley laundry pages with verified set images.
    "youngtown-washer-dryer-pickup",
    "carefree-washer-dryer-pickup",
    "cave-creek-washer-dryer-pickup",
    "anthem-washer-dryer-pickup",
    "new-river-washer-dryer-pickup",
    "apache-junction-washer-dryer-pickup",
    "sun-lakes-washer-dryer-pickup",
    "san-tan-valley-washer-dryer-pickup",
    "rio-verde-washer-dryer-pickup",
    "waddell-washer-dryer-pickup",
    "gold-canyon-washer-dryer-pickup",
    "el-mirage-az-washer-dryer-pickup",
    "guadalupe-az-washer-dryer-pickup",
    "paradise-valley-washer-dryer-pickup",
    "fountain-hills-washer-dryer-pickup",
    "litchfield-park-washer-dryer-pickup",
    "tolleson-washer-dryer-pickup",
    "chandler-washer-dryer-pickup",
    "gilbert-washer-dryer-pickup",
    "glendale-az-washer-dryer-pickup",
    "mesa-washer-dryer-pickup",
    "scottsdale-washer-dryer-pickup",
    "tempe-washer-dryer-pickup",
    "avondale-washer-dryer-pickup",
    "buckeye-washer-dryer-pickup",
    "goodyear-washer-dryer-pickup",
    "maricopa-washer-dryer-pickup",
    "peoria-az-washer-dryer-pickup",
    "queen-creek-washer-dryer-pickup",
    "sun-city-washer-dryer-pickup",
    "sun-city-west-washer-dryer-pickup",
    "surprise-washer-dryer-pickup",
    # Existing indexable Phoenix Valley specialty pages with appliance hero images.
    "phoenix-refrigerator-pickup",
    "phoenix-freezer-pickup",
    "phoenix-stove-oven-pickup",
    "mesa-stove-oven-pickup",
    "chandler-stove-oven-pickup",
    "tempe-stove-oven-pickup",
    "scottsdale-stove-oven-pickup",
    "gilbert-stove-oven-pickup",
]

slugs = []
seen_slugs = set()
for list_path in lists:
    if not list_path.exists():
        continue
    for raw in list_path.read_text(encoding="utf-8").splitlines():
        slug = raw.strip().strip("/")
        if slug and slug not in seen_slugs:
            seen_slugs.add(slug)
            slugs.append(slug)
for slug in extra:
    if slug not in seen_slugs:
        seen_slugs.add(slug)
        slugs.append(slug)

def normalize_image(src: str):
    src = unescape(src.strip())
    if not src:
        return None
    low = src.lower()
    if low.startswith("data:"):
        return None
    if src.startswith("//"):
        src = "https:" + src
    elif src.startswith("/"):
        src = BASE + src
    elif src.startswith("http://") or src.startswith("https://"):
        pass
    else:
        src = BASE + "/" + src.lstrip("./")

    parts = urlsplit(src)
    host = (parts.hostname or "").lower()
    if host not in {"freereliableappliancepickup.com", "www.freereliableappliancepickup.com"}:
        return None
    path_low = parts.path.lower()
    if any(x in path_low for x in [
        "file_00000000b7c082308dccc73e5bd3acd2",
        "favicon",
        "logo",
    ]):
        return None
    if not re.search(r"\.(?:jpe?g|png|webp|gif)$", parts.path, re.I):
        return None
    return urlunsplit(("https", "freereliableappliancepickup.com", parts.path, "", ""))

entries = []

# Preserve the homepage's real garage-appliance photo independently of city slugs.
home_path = ROOT / "index.html"
if not home_path.is_file():
    raise SystemExit("Homepage index.html missing")
home_source = home_path.read_text(encoding="utf-8", errors="replace")
home_images = re.findall(
    r"""<meta\b[^>]*property=['"]og:image['"][^>]*content=['"]([^'"]+)['"]""",
    home_source,
    re.I,
)
if len(home_images) != 1:
    raise SystemExit("Exactly one homepage og:image required for image sitemap")
home_image = normalize_image(home_images[0])
if not home_image or not (ROOT / urlsplit(home_image).path.lstrip("/")).is_file():
    raise SystemExit("Homepage hero image is not a valid local image")
entries.append((f"{BASE}/", [home_image]))

for slug in slugs:
    page_path = ROOT / slug / "index.html"
    if not page_path.exists():
        continue
    html = page_path.read_text(encoding="utf-8", errors="replace")

    candidates = []
    candidates.extend(re.findall(r'<img\b[^>]*\bsrc=["\']([^"\']+)["\']', html, re.I))
    candidates.extend(re.findall(r'<meta\b[^>]*property=["\']og:image["\'][^>]*content=["\']([^"\']+)["\']', html, re.I))

    images = []
    seen = set()
    for src in candidates:
        img = normalize_image(src)
        if img and img not in seen:
            seen.add(img)
            images.append(img)

    if images:
        page_url = f"{BASE}/{slug}/"
        entries.append((page_url, images[:12]))

page_urls = [page_url for page_url, _ in entries]
if len(page_urls) != len(set(page_urls)):
    raise SystemExit("Duplicate page URLs detected while generating image sitemap")

ET.register_namespace("", "http://www.sitemaps.org/schemas/sitemap/0.9")
ET.register_namespace("image", "http://www.google.com/schemas/sitemap-image/1.1")
ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
ins = "http://www.google.com/schemas/sitemap-image/1.1"
urlset = ET.Element(f"{{{ns}}}urlset")

for page_url, images in entries:
    u = ET.SubElement(urlset, f"{{{ns}}}url")
    ET.SubElement(u, f"{{{ns}}}loc").text = page_url
    for image_url in images:
        im = ET.SubElement(u, f"{{{ins}}}image")
        ET.SubElement(im, f"{{{ins}}}loc").text = image_url

tree = ET.ElementTree(urlset)
ET.indent(tree, space="  ")
out = ROOT / "sitemap-images.xml"
tree.write(out, encoding="utf-8", xml_declaration=True)

image_count = sum(len(images) for _, images in entries)
print(f"IMAGE_SITEMAP_PAGES={len(entries)}")
print(f"IMAGE_SITEMAP_IMAGES={image_count}")
