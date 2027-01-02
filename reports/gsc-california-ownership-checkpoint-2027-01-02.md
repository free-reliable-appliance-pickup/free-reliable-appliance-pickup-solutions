# January 2, 2027 — finalized Search Console ownership and indexability checkpoint

Baseline source commit: `684213a79236edff799ce67b37ea20049b276bd3`. GSC via Windsor.ai, finalized data only, December 3–30, 2026 versus November 5–December 2, 2026 (28 days each). 409 current page rows and 343 comparison page rows; 1,450 current query × page × device rows and 525 comparison rows. Average position is not a live local rank. Query anonymization and very small local-query samples limit interpretation. No leads or conversion impact inferred.

| Page | Previous impressions | Current impressions | Previous clicks | Current clicks | Previous position | Current position |
|---|---:|---:|---:|---:|---:|---:|
| /rancho-cucamonga-appliance-pickup/ | 365 | 120 | 3 | 4 | 7.66 | 11.27 |
| /ontario-appliance-pickup/ | 6 | 39 | 0 | 1 | 10.17 | 16.10 |
| /riverside-appliance-pickup/ | 40 | 44 | 1 | 0 | 9.53 | 8.07 |
| /san-bernardino-appliance-pickup/ | 5 | 73 | 0 | 3 | 7.60 | 6.18 |
| /fontana-appliance-pickup/ | 4 | 66 | 0 | 7 | 4.25 | 6.44 |
| /los-angeles-appliance-pickup/ | 48 | 213 | 2 | 1 | 7.58 | 14.76 |
| /los-angeles-county-appliance-pickup/ | 189 | 473 | 4 | 13 | 13.16 | 12.11 |
| /anaheim-appliance-pickup/ | 8 | 76 | 1 | 0 | 14.75 | 12.99 |
| /fresno-appliance-pickup/ | 6 | 162 | 1 | 1 | 7.50 | 22.75 |
| /stockton-appliance-pickup/ | 11 | 33 | 1 | 2 | 10.73 | 8.21 |
| /san-joaquin-county-appliance-pickup/ | 25 | 52 | 1 | 2 | 7.80 | 8.37 |
| /phoenix-appliance-pickup/ | 322 | 724 | 9 | 29 | 15.71 | 15.95 |
| /portland-appliance-pickup/ | 216 | 826 | 2 | 9 | 18.13 | 25.39 |
| /nationwide-washer-dryer-pickup/ | 21 | 238 | 1 | 6 | 8.52 | 8.37 |

## Priority findings

- Rancho general: overall impressions dropped 365→120 and average position 7.66→11.27, but clicks 3→4 and exact mobile city phrase “free appliance pickup rancho cucamonga” improved from 10.58 (19 impressions) to 2 (one impression, one click). Mobile generic “appliance removal” changed 5.86 (21 impressions) to 13 (two). Do not conflate exact city performance with broad query mix. Compare local mobile and desktop organic SERPs and investigate generic visibility before a title/body change.
- Ontario general: average position worsened with impressions expanding 6→39. Desktop “appliance removal ontario ca” improved 17→10.67 (2→12 impressions); one mobile “free appliance pickup ontario” impression averaged position 1. Not evidence of stable top placement. Preserve existing title/intent pending comparable local SERP.
- Fresno general: impressions 6→162 but clicks stayed one, position 7.50→22.75. Desktop “appliance removal fresno” averaged 49.86 (14 impressions) and mobile “free appliance removal fresno, ca” 9.25 (four). January 1 snippet change remains under observation until January 18; do not rewrite prematurely.
- LA general, Anaheim and Riverside: December 26 CTR experiments remain frozen through January 13 minimum; baseline includes pre-change days and is not a post-experiment verdict. LA County hub improved clicks 4→13, while LA city impressions increased and clicks declined 2→1. Distinguish city and county intent and do not consolidate merely because geographically relevant URLs appear for generic phrases.
- Stockton: position improved 10.73→8.21 with impressions 11→33 and clicks 1→2; county hub received two clicks from 52 impressions. Exact query “free appliance pick up stockton, ca” mobile city owner showed one impression at 5, county hub nine at 10.33. Track local ownership, no speculative redirects/noindex.
- National washer/dryer page: impressions 21→238; clicks 1→6; average position 8.52→8.37. Defend existing page. No form-lead attribution established through GSC.

## Indexability

Google URL Inspection through Windsor.ai returned PASS, Submitted and indexed, successful fetch and matching Google/user canonical for all 32 inspected URLs, including Rancho, Ontario, Fresno, Los Angeles, Anaheim, Riverside, Stockton, San Joaquin County, and 24 further high-impression URLs. No verified indexability defect in this inspected cohort. This does not establish all site URLs are indexed.

## Decision / next measurement

No ranking-content changes in this checkpoint. Obtain location/device-specific competitor organic SERPs before discretionary optimization; the currently connected Ubersuggest rank project is unavailable, Keyword.com returned an argument error, and Semrush project API remaining units are below its campaign-report charge. Preserve current experiments. Review finalized post-change windows after January 13/18 gates. Continue technical fixes only on separately verified defects. No direct production changes, synthetic leads, or claim of stable number-one placement.
