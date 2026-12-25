export interface FaqItem {
    question: string;
    answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
    {
        question: 'What is Design Your Invention?',
        answer:
            'Design Your Invention (DYI) is an intellectual property management software (IPMS) platform for pharma companies and IP boutique law firms. It brings multi-jurisdiction patent docketing, prior art search across 100+ patent authorities, and AI-assisted patent drafting for US, EP, IN, PCT (WO), JP, CN, GB, KR, CA, AU, and BR into one connected, audit-trailed workspace. The architecture follows FDA 21 CFR Part 11 patterns, with tenant-scoped data isolation so each organization keeps its portfolio separate.',
    },
    {
        question: 'Is the platform generally available or in private beta?',
        answer:
            'The full IP management platform is in private beta and under active development, so features can change during the beta. The public patent search tool is live and free to use today. If you want early access to the platform, book a demo or use the contact form and we will talk through your workflow and the current beta scope.',
    },
    {
        question: 'Who is Design Your Invention for?',
        answer:
            'DYI is built for pharma companies and IP boutique law firms that manage patent portfolios across multiple jurisdictions. Typical users include IP attorneys, patent paralegals, IP directors, and legal operations teams who need patent docketing, prior art search, fee and deadline tracking, and a defensible audit trail in one place, instead of spreadsheets and email.',
    },
    {
        question: 'What is IP management software?',
        answer:
            'IP management software is a specialized platform that helps law firms, corporations, and patent teams manage their intellectual property portfolios, including patent applications, PCT filings, office actions, deadlines, fees, and compliance requirements. It replaces spreadsheets and email-based tracking with a structured, searchable, and auditable system.',
    },
    {
        question: 'Which controls support an FDA 21 CFR Part 11-aligned workflow?',
        answer:
            'Every edit to a critical field requires a documented reason-for-change. The audit trail logs who made each change, what changed, and when, and is append-only: the application exposes no edit or delete path on audit history. Electronic approvals require re-authentication, and role-based access control limits who can perform sensitive actions. These are product capabilities, not a compliance certification. Validation and Part 11 compliance depend on each customer intended use, configuration, procedures, training, and quality system.',
    },
    {
        question: 'Can I manage PCT and PRV filings in one place?',
        answer:
            'Yes. The platform links PRV (provisional), PCT (international), and NPE (national phase entry) cases to their parent patent families. You can see the entire filing hierarchy in a visual family tree, track deadlines across all filing types, and manage office actions and fees from a single dashboard.',
    },
    {
        question: 'Can the platform manage patents across multiple jurisdictions?',
        answer:
            'Yes. Multi-jurisdiction portfolios are the core use case. Docketing covers US, PCT, EP, JP, CN, and IN, with PRV, PCT, and NPE cases linked to their parent application families so the full filing hierarchy is visible in one place. Deadlines, fees, and office actions are tracked across every jurisdiction in your portfolio, and fee analytics roll up spend with date-accurate multi-currency conversion into one reporting currency.',
    },
    {
        question: 'How does the platform help reduce deadline risk?',
        answer:
            'Supported statutory and procedural deadlines are derived from your case data rather than entered by hand, so they do not depend on someone remembering to add them to a calendar. Every deadline gets a 0 to 100 risk score with green, amber, and red levels, and automated email digests push what is due to the responsible owner before the date. A weekly stale-alert report also surfaces cases that are quietly going wrong without generating a hard deadline. Calculated dates are workflow aids: coverage depends on the case data you record, and a qualified patent professional remains responsible for verifying every date.',
    },
    {
        question: 'What patent fee types are supported?',
        answer:
            'The platform supports 42 fee types across 8 categories, including filing fees, examination fees, issue fees, maintenance/annuity fees, extension fees, petition fees, PCT fees, and miscellaneous fees. Each fee can be tracked as due, paid, waived, or overdue with full analytics and CSV export.',
    },
    {
        question: 'Is the platform multi-tenant?',
        answer:
            'Yes. Each organization gets a dedicated subdomain (e.g., yourfirm.designyourinvention.com) with tenant-scoped data. Isolation is enforced at the database level using Row-Level Security (RLS) inside tenant-scoped transactions, which is designed to prevent cross-organization access. Your organization data is kept separate from every other organization on the platform.',
    },
    {
        question: 'How does role-based access control work?',
        answer:
            'The platform supports five roles: Tenant Admin, Attorney, Paralegal, Viewer, and Inventor. Each role has granular permissions, and an Inventor is limited to the patent families they are assigned to. For example, Viewers can browse and search but cannot create, edit, or delete records. Permissions are enforced both in the UI and on the server, so access control cannot be bypassed.',
    },
    {
        question: 'Can I export my data?',
        answer:
            'Yes. Every list view (families, PRV applications, PCT filings, NPE cases, fees, and audit logs) supports one-click CSV export with all columns included. You can also use bulk actions to select multiple records for status changes or deletion with a single operation.',
    },
    {
        question: 'What security measures are in place?',
        answer:
            'The platform uses Auth0 for authentication with support for SSO, SAML, and multi-factor authentication. Access tokens are held in memory rather than written to browser storage, data is encrypted in transit and at rest, and documents are stored in encrypted S3 buckets with presigned URL access. High-risk actions require step-up re-authentication. Independent security assurance reports, such as SOC 2, have not been issued yet, and we will say so plainly in any security review.',
    },
    {
        question: 'Can I import my existing patent portfolio from spreadsheets?',
        answer:
            'Yes. Upload your existing Excel or CSV file and map its columns to ours. Every row is checked before anything is written, and the review shows which families and filings will be created, which records are already in your docket and will be skipped, and which rows need a fix. Confirm, and the import writes the records and records every import in the audit trail. Up to 5,000 rows per import.',
    },
    {
        question: 'What integrations are available?',
        answer:
            'The platform is a cloud-based web application that runs entirely in your browser, with no installation or plugins required. It supports CSV export for every list view, presigned S3 document downloads, and Auth0 SSO integration for enterprise identity providers including SAML and OAuth 2.0. A REST API is available for custom integrations with existing firm systems.',
    },
    {
        question: 'Is Design Your Invention cloud-based or on-premise?',
        answer:
            'Design Your Invention is a cloud-based web application that runs in your browser, with nothing to install or maintain. Each organization gets a dedicated subdomain with fully isolated data, enforced at the database level with Row-Level Security. Data is encrypted in transit and at rest, and documents are stored in encrypted storage with presigned access.',
    },
    {
        question: 'Is AI-generated patent drafting safe for filing?',
        answer:
            'AI-generated drafts are a starting point, not a final filing. AI-generated content may be incomplete or inaccurate and is not legal advice, so every draft carries a mandatory disclaimer and requires attorney review. The platform enforces a status workflow (draft, in review, approved): approval is recorded against the version the approver reviewed, and a filing export of an unapproved draft requires a documented override reason. Prior art snapshots, model details, and token counts are preserved for every generation, giving you a complete record of what the assistant saw and produced.',
    },
    {
        question: 'Which jurisdictions does AI patent drafting support?',
        answer:
            'Eleven offices are in the production set: US (USPTO, 35 USC 101/112), EP (EPO, EPC Article 84 and the EPC 2000 compound-for-use format), IN (Indian Patent Office, Section 3(d)/(i)/(j)/(k) exclusions), WO (WIPO/PCT, international-stage neutral drafting), JP (JPO, the multi-multi dependency ban), CN (CNIPA, the pharmaceutical-use claim form), GB (UKIPO), KR (MOIP, formerly KIPO), CA (CIPO), AU (IP Australia), and BR (INPI). Each supported jurisdiction has drafting guidance and mandatory section structure applied during generation, so claim format and section coverage follow local convention, with relevant statutory considerations flagged for attorney review.',
    },
    {
        question: 'How does prior art search work in the platform?',
        answer:
            'The in-app prior art search covers 100+ patent authorities without leaving your patent family view. It is a separate data source from the free public search tool, so result sets can differ. Patents can be searched seven ways: title and abstract, title, abstract and claims, claims, inventor, applicant, publication number, and compound. The Builder writes Boolean queries as concepts, a claim or abstract can be pasted as the query, and full-text search reads the description of US publications from 2006. Scientific papers and, in drug-discovery workspaces, clinical trials sit on their own tabs of the same search. Patents and papers are saved directly to the family with a relevance score, creating an auditable prior art record.',
    },
    {
        question: 'How does office action analysis and response work?',
        answer:
            'Office action analysis reads a USPTO office action, once an attorney confirms the documents, into an issue map with the legal basis, affected claims, and cited references for each issue, and charts every claim limitation against the cited passages. Every quotation is matched to the source text before it is stored, and an authorized attorney signs the analysis. The response is then built on the signed analysis: a strategy for every issue, a claim listing with status identifiers, and support for inserted claim language in the application as filed. Replies under 37 CFR 1.111 and amendments after final under 37 CFR 1.116 are supported. Approval requires an attorney who did not last revise the draft, approved content is locked, and the reply exports to Word for the attorney to file. AI drafting aids are available only where the capability has completed its evaluation and workspace policy permits it. Other jurisdictions are planned, starting with EP.',
    },
    {
        question: 'Does the platform support pharmaceutical patent workflows?',
        answer:
            'Yes. Pharma companies are one of the two core audiences. Prior art search finds patents by compound, shows each compound a patent discloses with its 2D structure and identifiers, and, in drug-discovery workspaces, links those compounds to registered clinical trials. AI-assisted drafting applies Indian Patent Office drafting rules and flags the Section 3 exclusions that shape pharma patentability for attorney review, and the audit-first architecture follows FDA 21 CFR Part 11 patterns for regulated workflows.',
    },
    {
        question: 'How do I choose the right patent management software?',
        answer:
            'Look for a platform that covers your whole workflow in one place rather than a docketing tool plus separate prior art and drafting subscriptions. Practical criteria are multi-jurisdiction docketing, automatic deadline derivation, fee and renewal tracking, built-in prior art search, office action analysis connected to the docket, an easy way to import an existing portfolio, and an audit trail and access control that meet your compliance needs. Design Your Invention is built to cover all of these in a single platform, with a capability-by-capability breakdown on the comparison page.',
    },
    {
        question: 'How much does Design Your Invention cost?',
        answer:
            'Starter is free during private beta. Access is by request, with no credit card required. Compliance Pro pricing is not published yet and is tailored to your users, modules, and portfolio size. Book a demo or use the contact form and we will share current pricing for your situation. We keep Compliance Pro pricing out of marketing until it is final and public, so a quote reflects what actually applies to your team.',
    },
    {
        question: 'Is the Starter plan really free?',
        answer:
            'Yes, during private beta. Access is by request through the contact form, and no credit card is required. Starter covers unlimited patent families, the provisional, PCT, and national-phase modules, office action and deadline tracking, annuity and maintenance fees, email deadline reminders, CSV and Excel export, document attachments, role-based access for up to 5 users, and a basic audit log.',
    },
    {
        question: 'How is Compliance Pro priced?',
        answer:
            'Compliance Pro pricing is tailored to the number of users, the modules you need, and the size of your portfolio. It is not published yet. Book a compliance demo and we will walk through your workflow and share current pricing for your team.',
    },
    {
        question: 'Which plan includes the FDA 21 CFR Part 11-aligned controls?',
        answer:
            'Compliance Pro. It adds reason-for-change on critical edits, an append-only field-level audit trail, and electronic signatures with re-authentication, alongside unlimited users and roles and SSO. Starter includes a basic audit log and role-based access for up to 5 users. Part 11-aligned controls are product capabilities, not a compliance certification: they have not been independently audited, and no SOC 2 report has been issued.',
    },
    {
        question: 'How does Design Your Invention compare to legacy tools like Anaqua, Clarivate, or AppColl?',
        answer:
            'Most IP teams run a docketing system plus separate tools for prior art search and drafting, with spreadsheets for chemistry and fees. Design Your Invention unifies multi-jurisdiction docketing, prior art search across 100+ patent authorities, AI-assisted drafting for US, EP, IN, PCT, JP, CN, GB, KR, CA, AU, and BR, USPTO office action analysis and response, and chemistry enrichment in one connected, audit-trailed platform. The comparison page has a capability-by-capability breakdown against the typical legacy setup.',
    },
    {
        question: 'Is my content used to train AI models?',
        answer:
            'No. Invention details and prior art are sent to the model provider only to generate the draft you asked for, under an enterprise API agreement that does not permit training on customer content. Prompts carry no personal data unless an attorney puts it there, every generation is recorded against a frozen prior-art snapshot, and the retention terms, provider, and processing regions in force are shared as part of security review.',
    },
    {
        question: 'What security certifications does Design Your Invention hold?',
        answer:
            'None yet, and we will not imply otherwise. The security program is being built around the AICPA Trust Services Criteria, but no SOC 2 Type I or Type II report has been issued and no independent security audit has been completed. What exists today is architectural: tenant-scoped authorization with database row-level security, role-based access control, encryption in transit and at rest, append-only audit history, and step-up authentication on high-risk actions.',
    },
];

/**
 * Curated subset shown in the homepage FAQ section (and mirrored in the
 * homepage FAQPage JSON-LD). The full list lives on the dedicated /faq/ page;
 * the homepage links there via a "view all" link. These are the questions a
 * buyer asks before a demo (what it is, its status, who it is for, cost, AI
 * data use, certifications), not ones the page's sections already answer.
 */
const HOME_FAQ_QUESTIONS: readonly string[] = [
    'What is Design Your Invention?',
    'Is the platform generally available or in private beta?',
    'Who is Design Your Invention for?',
    'How much does Design Your Invention cost?',
    'Is my content used to train AI models?',
    'What security certifications does Design Your Invention hold?',
];

export const HOME_FAQ_ITEMS: FaqItem[] = HOME_FAQ_QUESTIONS.flatMap((question) =>
    FAQ_ITEMS.filter((item) => item.question === question),
);

/**
 * The questions shown on /pricing/ (and mirrored in that page's FAQPage
 * JSON-LD): what each plan costs, what is in it, and the product's status.
 */
const PRICING_FAQ_QUESTIONS: readonly string[] = [
    'How much does Design Your Invention cost?',
    'Is the Starter plan really free?',
    'How is Compliance Pro priced?',
    'Which plan includes the FDA 21 CFR Part 11-aligned controls?',
    'Is the platform generally available or in private beta?',
    'What security certifications does Design Your Invention hold?',
];

export const PRICING_FAQ_ITEMS: FaqItem[] = PRICING_FAQ_QUESTIONS.flatMap((question) =>
    FAQ_ITEMS.filter((item) => item.question === question),
);
