# California nine-city laundry intake technical repair

Current-main replacement for PRs #1572 and #1570. Base commit: 342553052343d4a75aa7031c33d8544442229cbb. Do not merge older overlapping proposals separately after release.

## Manifest

- `cathedral-city-washer-dryer-pickup/index.html`
- `indian-wells-washer-dryer-pickup/index.html`
- `indio-washer-dryer-pickup/index.html`
- `la-quinta-washer-dryer-pickup/index.html`
- `palm-desert-washer-dryer-pickup/index.html`
- `palm-springs-washer-dryer-pickup/index.html`
- `rancho-mirage-washer-dryer-pickup/index.html`
- `loma-linda-washer-dryer-pickup/index.html`
- `redlands-washer-dryer-pickup/index.html`

Seven Coachella cities receive existing structured location, stairs, required photo-sharing plan, optional photo link, ZIP validation and missing city/service attribution. Redlands and Loma Linda receive their previously proposed photo intake fixes. Exact original patch lines verified against pinned main; byte-identical outside-form HTML and original form opening tags and all existing field names preserved. No SEO experiment, routing, phone, image, sitemap or metadata change. No fake lead or actual receipt test. Exact-head CI, independent review, browser QA and explicit accountable-maintainer approval required before release.
