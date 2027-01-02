# Google AI visibility and next-market prioritization — 2027-01-02

## First-party data
Windsor.ai Search Console connector, property `sc-domain:freereliableappliancepickup.com`. Finalized 28-day windows, search type web, include_fresh_data=false. Site-level AI metrics retrieved separately without page dimension; do not add to ordinary web traffic because measurement scopes may overlap. Google generative AI features reporting (AI Overviews/AI Mode) as exposed by connector; not a count of all AI platforms or citations, not rank or lead attribution. No cache age reported.

| Metric | Nov 5–Dec 2, 2026 | Dec 3–30, 2026 | Change |
|---|---:|---:|---:|
| AI impressions | 383 | 1,085 | +183.3% |
| AI clicks | 46 | 129 | +180.4% |
| AI CTR | 12.01% | 11.89% | -0.12 pp |

Page-level web AI breakdown (227 rows, not summed for site total). Highest impression pages:
| Page | AI impressions | AI clicks |
|---|---:|---:|
| /phoenix-appliance-pickup/ | 90 | 10 |
| /portland-appliance-pickup/ | 88 | 6 |
| / | 57 | 8 |
| /los-angeles-county-appliance-pickup/ | 55 | 5 |
| /los-angeles-appliance-pickup/ | 36 | 1 |
| /stove-oven-pickup/ | 35 | 1 |
| /sacramento-appliance-pickup/ | 33 | 3 |
| /california-appliance-pickup/ | 32 | 3 |
| /san-bernardino-county-appliance-pickup/ | 31 | 3 |
| /nationwide-washer-dryer-pickup/ | 31 | 3 |
| /salem-appliance-pickup/ | 28 | 3 |
| /orange-county-appliance-pickup/ | 23 | 4 |
| /rancho-cucamonga-appliance-pickup/ | 22 | 0 |
| /denver-appliance-pickup/ | 19 | 2 |
| /garden-grove-appliance-pickup/ | 18 | 3 |

## Strategy and guardrails
- Defend Phoenix, Portland, homepage and Los Angeles County as the strongest observed AI landing pages; Portland and homepage already have future experiment gates (Jan 16 and Jan 5).
- Google Web finalized page-level impressions/average positions: Phoenix 724/15.95, Los Angeles County 473/12.11, Sacramento 376/17.66 and Denver 315/19.97. Denver has 4 web clicks; Sacramento 10. Prioritize exact-city/device/query competitor evidence then reversible one-variable experiments when warranted. Rancho Cucamonga general has 120 ordinary web impressions and 22 AI impressions (zero AI clicks), but sample is small; do not infer a stable rank.
- Preserve protected LA city (Jan 13), Orange County (Jan 15), Fresno (Jan 18), California state hub (Jan 3) and Sacramento County (Jan 6). No new indexable permutations or speculative copy churn. Prioritize verifiable local authority/reuse referrals and authentic customer evidence.
- Form-only improvements are distinct from ranking experiments; no synthetic submissions or claims of downstream leads or rankings. Follow up with later finalized equal-window data, not same-day proof of impact. No traffic attribution outside Google.

Baseline repository commit: `121d69d22a5b885652d2d4e98b10cb0fa6444c92`. This is a diagnostic report only; no production HTML changes.
