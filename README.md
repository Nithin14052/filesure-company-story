# FileSure company profile

A static, local-first reader for the supplied fictional company. Start with the story and latest accounts, switch between revenue, profit, margin and table views, filter the filing timeline, then expand findings to compare original evidence. Open JSON replaces the report in memory until refresh.

## Run and verify

Use Node 24 LTS or a compatible newer version with npm. Tested with Node 26.8.1 on Windows.

```sh
npm ci
npm run dev
npm test
npx tsc
npm run build
npm run preview
node check.mjs
```

Use the printed local URLs. Stop each interactive server with Ctrl+C before continuing. The optional final command uses installed Google Chrome via Playwright Core and starts its own preview server. It prints measurements and interaction results and writes five screenshots. Serve over HTTP so the browser can fetch the JSON.

## Architecture and directory guide

```text
public/filings.json or local file
              ↓
src/model.ts     parse → validate → normalize → calculate ratios
              ↓
src/analyze.ts   reconcile IDs → sort → select accounts → detect gaps and anomalies
              ↓
src/story.ts     narrative and Indian currency formatting
              ↓
src/main.tsx     React overview, Recharts, timeline and evidence
src/style.css    Tailwind and responsive layout
src/model.test.ts  Vitest regression suite
check.mjs          Chrome smoke check
vite.config.ts     relative asset URLs and Tailwind
```

Each event retains raw input, source index, ID, form, category, ISO filing day, FY start year, revision flag and nullable INR revenue and profit. Annual rows retain the selected event. Findings link to affected events. Processing runs once per file. Maps group IDs and years, sorting costs O(n log n), and timeline and findings display in batches. No API, storage or telemetry is needed.

## Interpretation

- Accept ISO dates and DD/MM/YYYY. Filing dates approximate event timing. Undated records appear last. FY uses YYYY-YY. Seven null years on nonannual forms are expected. No outside reporting obligations are assumed.
- Compare matching IDs after date normalization. S1081 counts once. Conflicting IDs are quarantined. A unique latest explicitly revised statement wins if every candidate has a valid date. S1171 replaces S1166, changing revenue from 402.9 to 412.9 lakh and profit from 31.5 to 29.8 lakh. Both remain visible.
- Convert numeric rupees, lakhs and crores to INR rounded to paise. Missing or unsupported amounts remain null. Charts and tables use compact rounded labels. Inspect originals for precision. FY 2020-21 is absent between reported periods. Growth requires adjacent years and positive prior revenue. Null ratios display a dash.
- Review thresholds are screening choices. Revenue growth of at least 100% or decline of at least 75%, margin movement of at least 20 percentage points, negative revenue or absolute margin above 100% trigger review. Early growth and recovery can be genuine. S1239 reports both revenue and profit in lakhs. Its margin remains near neighbouring years despite the scale change. Verify units before relying on trends.
- S1190 and S1102 match on lender and ₹1.2 crore, with repayment filed first. Matching is heuristic. S1130 and S1131 show distinct people on one date. Neither sequence proves a legal or business outcome.

## Limits

The reader expects the supplied English form labels and field names. It does not reconcile director identities, infer missing annual returns or validate against a registry. The story selects recent events and losses. JavaScript numbers may lose precision at extreme sizes. Files are processed in memory. Very wide charts scroll locally. No large-volume benchmark or full accessibility audit was performed.

## Static deployment

Run npm ci and npm run build. In Netlify, sign in and open [Netlify Drop](https://app.netlify.com/drop). Drag the extracted dist directory containing index.html, assets and filings.json onto the drop area. Open the assigned URL and verify the company name and table. For Git deployment use the project root, build command npm run build and publish directory dist. No secrets or environment variables are required. Anything in public is downloadable, so only publish approved data.
