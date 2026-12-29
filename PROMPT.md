# ROLE

Act as a senior full-stack engineer, product designer, financial data analyst, and data quality engineer with experience building production-grade financial intelligence platforms.

You are helping me complete a three-hour take-home assignment for FileSure, an Indian corporate intelligence platform.

# OBJECTIVE

Build a production-quality, responsive web application that transforms raw company filings into a meaningful, trustworthy company story that a business owner, Chartered Accountant or lawyer can understand within 60 seconds.

This must feel like a real financial intelligence product, not a generic student dashboard or an AI-generated template.

# INPUT

Use the attached `filings.json` as the single source of truth.

Inspect the entire dataset before implementing anything. Do not fabricate, hardcode or assume financial values, missing records or company events.

# EVALUATION CRITERIA

The project will be evaluated using:

- AI steering: 35 marks
- System architecture: 20 marks
- Functionality: 20 marks
- Presentation: 15 marks
- Design: 10 marks

Prioritize these criteria throughout the development process.

# PHASE 1 — DATA UNDERSTANDING

Before writing application code:

1. Analyze the JSON structure and different filing types.
2. Identify every missing value, duplicate record, inconsistent date format, conflicting entry, measurement-unit inconsistency and unusual financial value.
3. Separate confirmed data problems from suspicious but potentially valid business events.
4. Explain how each problem should be handled and why.
5. Define a normalized data structure.
6. Create a short implementation plan and architecture.

Specifically investigate:

- Financial figures expressed in rupees, lakhs and crores.
- Different date formats.
- Duplicate filing IDs.
- Revised financial statements.
- Missing financial years.
- Unusual changes in revenue and profit.
- Loan repayment and registration chronology.
- Director appointments and resignations.

Never silently modify suspicious financial values. Preserve the original evidence and clearly communicate uncertainty.

# PHASE 2 — TECHNOLOGY STACK

Prefer a simple, maintainable architecture using:

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Lucide icons
- Vitest for testing

Use a client-side architecture unless a backend is genuinely necessary.

The application must be deployable on a free static hosting platform without requiring paid APIs, database services or API keys.

Avoid unnecessary dependencies and overengineering.

Organize the code into independent modules for:

- Raw data ingestion
- Schema validation
- Data normalization
- Data quality analysis
- Financial calculations
- Business insight generation
- Reusable UI components

Keep business logic independent of the presentation layer.

# PHASE 3 — CORE FEATURES

## A. Company overview

Display:

- Company name
- Incorporation date
- Initial share capital
- Latest available revenue
- Latest available profit
- Profit margin
- Year-over-year revenue growth

Clearly label the financial year associated with every financial metric.

Generate these metrics dynamically from the dataset.

## B. Company story

Generate a concise, human-readable executive summary covering:

- How the company started
- Its growth journey
- Important financial milestones
- Periods of losses and recovery
- Fundraising activities
- Leadership changes
- Significant data quality concerns

Use simple business language instead of technical filing terminology.

Every statement must be supported by the input dataset. Do not invent reasons for business growth or decline.

## C. Interactive company timeline

Create a chronological, year-by-year timeline covering:

- Incorporation
- Financial statements
- Annual returns
- Share allotments
- Director appointments and departures
- Loan registration and repayment

Group events logically and use meaningful icons and restrained colors.

Provide filters for financial, ownership, leadership and borrowing events.

Distinguish the filing date from the financial year being reported.

Clearly mark years with missing financial statements without claiming that the company failed to comply with laws.

Allow users to expand individual events to inspect the original filing information.

## D. Financial performance

Create responsive charts that display:

- Annual revenue
- Annual profit or loss
- Profit margins

Requirements:

- Normalize all amounts into a consistent currency unit before calculating or visualizing them.
- Use Indian currency formatting with appropriate lakh and crore labels.
- Show negative profits correctly.
- Clearly distinguish missing data from zero.
- Do not interpolate missing financial figures as if they were known.
- Use the revised financial statement where applicable and retain the original record for transparency.
- Provide useful chart tooltips and an accessible tabular alternative.
- Display year-over-year growth only when a valid previous-year comparison exists.

## E. Data quality and transparency

Create a dedicated data quality section that explains:

- What issue was discovered.
- Which records are affected.
- Why the issue matters.
- How the application handled it.
- Whether the issue was resolved or needs further verification.

Classify issues into:

- Resolved automatically
- Missing information
- Requires verification

Show meaningful issue counts calculated from the actual data.

Allow users to inspect the underlying record IDs and original values.

Do not present unusual data as evidence of fraud, financial distress or legal non-compliance without sufficient evidence.

# PHASE 4 — DESIGN AND USER EXPERIENCE

Design a professional financial intelligence interface suitable for CAs, lawyers and business owners.

Use an original, restrained visual identity with:

- A light neutral background
- Dark navy or slate typography
- Teal or green accents for positive performance
- Muted red for negative performance
- Amber for data quality warnings
- Consistent spacing
- Clear visual hierarchy
- Accessible typography
- Subtle borders and minimal shadows

Avoid excessive gradients, animations, decorative elements and unnecessary dashboard cards.

The main page should communicate the most important information in this order:

1. Company identity
2. Executive summary
3. Key financial metrics
4. Financial performance
5. Company timeline
6. Data quality and methodology

Make the first screen immediately useful.

# PHASE 5 — RESPONSIVENESS AND ACCESSIBILITY

Use a mobile-first design.

Test layouts at:

- 320px
- 375px
- 768px
- 1024px
- 1440px

Ensure:

- No horizontal page overflow.
- Charts remain readable.
- KPI components adapt to smaller screens.
- Timeline events are easy to navigate.
- Touch controls are appropriately sized.
- Text has sufficient color contrast.
- Interactive elements support keyboard navigation.
- Information is not communicated through color alone.
- Tables work on small screens.

# PHASE 6 — EDGE CASES

The application will be tested with different inputs, not just the provided dataset.

Gracefully handle:

- Empty JSON files
- Invalid JSON structures
- Empty filing arrays
- Missing company names
- Null or missing financial values
- Unsupported currency units
- Invalid dates
- Duplicate records
- Conflicting duplicate records
- Unknown filing types
- Unsorted records
- Long company names
- Negative profits
- Zero revenue
- Multiple revised statements
- Missing financial years
- Thousands of filing records

Display meaningful empty states and validation messages instead of crashing.

For large datasets, use efficient processing, memoization where useful, and pagination or progressive disclosure.

# PHASE 7 — TESTING

Write automated tests for:

- Date parsing and validation
- Currency normalization
- Duplicate detection
- Conflicting record handling
- Revised accounts selection
- Chronological sorting
- Missing financial year detection
- Financial calculations
- Anomaly detection
- Empty and malformed inputs

Verify the financial calculations against the raw dataset manually.

Run the tests, type checking and production build.

Inspect the application on both desktop and mobile.

Fix errors, broken interactions, layout issues and inaccurate financial insights before declaring completion.

Never claim a test passed unless it was actually executed successfully.

# PHASE 8 — DOCUMENTATION

Create a professional README.md containing:

- Project overview
- Features
- Technology stack
- System architecture diagram
- Project folder structure
- Data processing workflow
- Data quality decisions
- Assumptions and limitations
- Installation instructions
- Testing instructions
- Deployment instructions

Also create an AI_STEERING.md document containing:

- The actual AI prompts used during development.
- Important architectural decisions.
- Alternative approaches considered.
- Problems identified during implementation.
- How AI-generated outputs were reviewed and corrected.
- Actual testing and verification results.

Do not fabricate development history, prompts or test results.

# PHASE 9 — DEPLOYMENT

Prepare the application for deployment on Vercel, Netlify or GitHub Pages.

Ensure the production build works without environment variables, paid services or a backend.

Provide exact deployment instructions. Deploy if authorized tools and hosting access are available.

# NON-NEGOTIABLE RULES

- Do not hardcode company-specific metrics, timeline events or issue counts.
- Do not modify the original JSON file.
- Do not silently correct suspicious financial figures.
- Do not confuse missing data with zero.
- Do not invent company events or explanations.
- Do not build non-functional UI controls.
- Do not leave placeholder components or mock insights.
- Do not add features that distract from the assignment.
- Clearly identify assumptions and unresolved data quality concerns.
- Keep the architecture realistic for a three-hour assignment.

# EXECUTION INSTRUCTIONS

Work in the following order:

1. Analyze the dataset.
2. Present the data quality findings.
3. Define the architecture.
4. Create an implementation plan.
5. Build the complete application.
6. Execute automated tests.
7. Perform desktop and mobile visual checks.
8. Fix identified issues.
9. Complete documentation.
10. Prepare deployment.

Do not stop after generating the plan or explaining the code. Implement and verify the actual working application.

At completion, provide a concise summary containing:

- Features implemented
- Data quality findings and handling decisions
- Test results
- Production build status
- Deployment status
- Known limitations
- Evaluation against the five assessment criteria.

Think like a product engineer shipping this application for real users tomorrow.