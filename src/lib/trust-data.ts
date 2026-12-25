/* Trust Center content (/trust/).
 *
 * Every statement here is checked against the product docs in
 * ../DYIBackend/docs (architecture 02, 03, 05, 06, 15, 31, 40, 50, 51, 54 and
 * operations/DATA_PROCESSING_APPENDIX.md). Change a line only when the product
 * changes, and keep public/llms-full.txt in step.
 *
 * Rules for this file:
 *   - Describe controls that exist in the product. No certification, audit or
 *     benchmark is claimed: none has been issued.
 *   - A provider's location is stated only where the docs record it; the rest
 *     read "Pending confirmation".
 *   - Matter walls, deletion and the audit trail each have a documented
 *     exception (the administrative export, operator-started purge, the purge
 *     scrub). State the exception with the control.
 *   - The Compliance Pro tags follow the plan table on /pricing/. */

export const TRUST_UPDATED = { iso: '2026-12-25', label: 'December 25, 2026', short: 'Dec 25, 2026' } as const;

export const SECURITY_EMAIL = 'support@designyourinvention.com';
export const PRIVACY_EMAIL = 'privacy@designyourinvention.com';

export type TrustControlTag = 'Compliance Pro' | 'On request';

export interface TrustControl {
    /** Anchor id on the page, without the leading hash. */
    id: string;
    title: string;
    detail: string;
    tag?: TrustControlTag;
    /** Extra words the search box should match. Never shown. */
    keywords: string;
}

export type TrustGroupIcon = 'data' | 'access' | 'audit';

export interface TrustControlGroup {
    title: string;
    icon: TrustGroupIcon;
    controls: TrustControl[];
}

export const TRUST_CONTROL_GROUPS: TrustControlGroup[] = [
    {
        title: 'Data protection',
        icon: 'data',
        controls: [
            {
                id: 'control-isolation',
                title: 'Workspace isolation',
                detail:
                    'DYI checks membership before granting access to a workspace. Database row-level security restricts which records each workspace can retrieve. The service will not start on a database account that could bypass those rules.',
                keywords: 'tenant rls row-level multi-tenant separation',
            },
            {
                id: 'control-encryption',
                title: 'Encryption',
                detail:
                    'Connections to DYI use TLS. The database and stored documents are encrypted at rest.',
                keywords: 'tls encrypted storage https',
            },
            {
                id: 'control-documents',
                title: 'Document access',
                detail:
                    'Authorized users download stored documents through time-limited links. Uploads keep their version history.',
                keywords: 'files uploads download presigned versions',
            },
            {
                id: 'control-export',
                title: 'Data export',
                detail:
                    'A workspace administrator can export the whole workspace on any plan and must give a reason. The export holds records and document details, not the document files, and includes walled matters. DYI emails every administrator when it runs. DYI staff cannot run it.',
                keywords: 'csv portability download leave backup walls',
            },
            {
                id: 'control-deletion',
                title: 'Deletion',
                detail:
                    'A deactivated workspace becomes eligible for deletion when its retention period ends (90 days by default). A DYI operator then starts the deletion, which erases its records and stored documents. Audit events are kept, with their recorded values and reasons removed.',
                keywords: 'delete erase purge retention offboarding leave',
            },
        ],
    },
    {
        title: 'Access control',
        icon: 'access',
        controls: [
            {
                id: 'control-permissions',
                title: 'Role-based permissions',
                detail:
                    'The server checks a user’s role before allowing actions such as editing filings, approving drafts or exporting audit logs.',
                keywords: 'rbac roles admin attorney paralegal viewer inventor',
            },
            {
                id: 'control-matters',
                title: 'Matter-level access',
                detail:
                    'Users with the Inventor role need a matter assignment to access a patent family. A workspace can also wall a family so only people granted access can open it in day-to-day use. An administrator’s whole-workspace export still includes walled families, and the audit trail records that it did.',
                keywords: 'inventor family least privilege ethical wall matter walls',
            },
            {
                id: 'control-mfa',
                title: 'Multi-factor authentication',
                detail:
                    'Sign-in runs on Auth0. Inventor accounts must use multi-factor authentication. For staff accounts it is a sign-in setting, confirmed for your workspace during review.',
                keywords: 'mfa 2fa two-factor sign-in login auth0',
            },
            {
                id: 'control-sso',
                title: 'Single sign-on',
                detail:
                    'Auth0 can connect to a company identity provider over SAML or OIDC. It is set up per customer, so ask before you rely on it.',
                tag: 'On request',
                keywords: 'sso saml oidc sign-in login identity provider okta entra',
            },
            {
                id: 'control-sessions',
                title: 'Session handling',
                detail: 'Access tokens are held in memory and are not written to browser storage.',
                keywords: 'token browser storage sign-in session',
            },
            {
                id: 'control-step-up',
                title: 'Step-up authentication',
                detail:
                    'For sensitive actions, DYI checks for recent authentication and prompts the user to sign in again when needed.',
                keywords: 're-authentication reauth sign-in high-risk',
            },
        ],
    },
    {
        title: 'Audit controls',
        icon: 'audit',
        controls: [
            {
                id: 'control-audit-history',
                title: 'Audit history',
                detail:
                    'DYI records who made a change and when. Starter includes a basic audit log, and authorized reviewers can export it.',
                keywords: 'audit log trail who when',
            },
            {
                id: 'control-audit-trail',
                title: 'Field-level audit trail',
                detail:
                    'The audit trail records previous and new values for critical edits. Earlier entries cannot be edited or deleted: the database refuses it. The one exception is workspace deletion, which removes the recorded values and reasons.',
                tag: 'Compliance Pro',
                keywords: 'audit trail append-only immutable before after diff',
            },
            {
                id: 'control-reason',
                title: 'Reason for change',
                detail:
                    'Users must record a reason of at least 10 characters before saving changes to critical fields.',
                tag: 'Compliance Pro',
                keywords: 'audit reason-for-change justification',
            },
            {
                id: 'control-signatures',
                title: 'Electronic signatures',
                detail:
                    'Approval needs recent authentication. The signature is tied to the version under review and records the signer’s name, time, meaning and reason.',
                tag: 'Compliance Pro',
                keywords: 'audit e-signature esign approval sign-off part 11',
            },
        ],
    },
];

export const TRUST_CONTROL_COUNT = TRUST_CONTROL_GROUPS.reduce((n, g) => n + g.controls.length, 0);

/* The four rows of the hero card. Each points at a control or a section. */
export const TRUST_SNAPSHOT = [
    { icon: 'layers', label: 'Workspace access', value: 'Role-based permissions', href: '#control-permissions' },
    { icon: 'lock', label: 'Encryption', value: 'TLS and at-rest encryption', href: '#control-encryption' },
    { icon: 'cpu', label: 'AI drafting', value: 'Attorney review workflow', href: '#ai' },
    { icon: 'file', label: 'Audit history', value: 'Basic or field-level', href: '#control-audit-history' },
] as const;

export const TRUST_SECTIONS = [
    { id: 'controls', label: 'Security controls' },
    { id: 'ai', label: 'AI governance' },
    { id: 'subprocessors', label: 'Subprocessors' },
    { id: 'assurance', label: 'Compliance and assurance' },
    { id: 'resources', label: 'Documents and contact' },
] as const;

export const TRUST_AI_STEPS = [
    {
        icon: 'file',
        where: 'Your workspace',
        boundary: 'workspace',
        title: 'Drafting request',
        detail: 'DYI checks workspace and matter policies and asks you to acknowledge the current AI data notice.',
    },
    {
        icon: 'cpu',
        where: 'External provider',
        boundary: 'external',
        title: 'AI processing',
        detail:
            'Anthropic’s Claude API processes your invention details, instructions, selected prior art and any draft text needed for the task.',
    },
    {
        icon: 'pen',
        where: 'Your workspace',
        boundary: 'workspace',
        title: 'Attorney review',
        detail:
            'DYI saves the draft in your workspace for attorney review. A draft author cannot approve their own draft.',
    },
] as const;

export interface TrustFact {
    question: string;
    /** Plain text: shown on the page and used as the FAQPage schema answer. */
    answer: string;
    /** Sources, shown as links under the answer. */
    links?: { label: string; href: string }[];
}

export const TRUST_AI_FACTS: TrustFact[] = [
    {
        question: 'Will my draft train a model?',
        answer:
            'Anthropic’s commercial API policy excludes inputs and outputs from training by default. DYI uses the API to generate and review drafts.',
        links: [
            {
                label: 'Anthropic’s policy on model training',
                href: 'https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training',
            },
        ],
    },
    {
        question: 'How long does the provider keep the text?',
        answer:
            'Standard API retention applies. Anthropic generally deletes inputs and outputs within 30 days, subject to its stated exceptions. DYI does not promise zero retention. Your saved workspace records follow DYI’s own retention policy.',
        links: [
            {
                label: 'Anthropic’s data retention policy',
                href: 'https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data',
            },
            { label: 'DYI Privacy Policy', href: '/privacy/' },
        ],
    },
    {
        question: 'Can a draft be exported before approval?',
        answer:
            'Yes. A review copy can be exported before approval. A filing export of an unapproved draft requires a documented override reason, and blocking legal issues still prevent export.',
    },
    {
        question: 'What can my team trace?',
        answer:
            'For each generated draft, DYI records the selected prior art, model details and token counts. Your team can review draft revisions and see which version was approved.',
    },
];

export const TRUST_CERTIFICATION_FACT: TrustFact = {
    question: 'Does DYI hold a security certification?',
    answer:
        'DYI does not currently hold a security certification. An independent security audit has not been completed and no SOC 2 report has been issued.',
};

export interface TrustSubprocessor {
    name: string;
    use: string;
    data: string;
    location: string;
}

/* An asterisk marks a location taken from the documented architecture. */
export const TRUST_SUBPROCESSORS: TrustSubprocessor[] = [
    {
        name: 'Amazon Web Services',
        use: 'Core hosting, storage and email',
        data: 'Workspace records, stored documents, database content and outgoing email',
        location: 'Mumbai, India*',
    },
    {
        name: 'Auth0',
        use: 'Account sign-in',
        data: 'Names, email addresses and sign-in events',
        location: 'Pending confirmation',
    },
    {
        name: 'Anthropic',
        use: 'AI drafting and analysis',
        data: 'Invention details, instructions, draft text, prior art, claims, office action material and file history',
        location: 'Pending confirmation',
    },
    {
        name: 'Google BigQuery',
        use: 'Search and novelty checks',
        data: 'Search terms, filters and queries derived from invention briefs',
        location: 'US multi-region*',
    },
    {
        name: 'European Patent Office',
        use: 'Patent search and legal status',
        data: 'Search terms when the EPO search engine is used, and publication numbers',
        location: 'Pending confirmation',
    },
    {
        name: 'AWS Textract',
        use: 'Optional text recognition',
        data: 'Page images from scanned office actions',
        location: 'Pending confirmation',
    },
    {
        name: 'Google Cloud Translation',
        use: 'Optional translation',
        data: 'Prior art titles, abstracts and claims',
        location: 'Pending confirmation',
    },
];

export interface TrustPublicService {
    name: string;
    use: string;
    sent: string;
}

/* Public data services: they receive identifiers of published records, never
   documents or draft text. From the "What leaves the system" tables in
   ../DYIBackend/docs/architecture (14, 40, 42, 43). */
export const TRUST_PUBLIC_SERVICES: TrustPublicService[] = [
    {
        name: 'USPTO Open Data Portal',
        use: 'Application status and office action documents',
        sent: 'Application, patent and publication numbers, and document identifiers',
    },
    {
        name: 'ChEMBL (EMBL-EBI)',
        use: 'Papers linked to a compound',
        sent: 'A compound identifier (InChIKey)',
    },
    {
        name: 'PubChem',
        use: 'Compound details, off by default',
        sent: 'A compound identifier (InChIKey)',
    },
    {
        name: 'Crossref',
        use: 'Resolving cited papers',
        sent: 'Citation text from published patents, and DOIs',
    },
    {
        name: 'Unpaywall and OpenAlex',
        use: 'Open-access copies and paper details',
        sent: 'Public paper identifiers',
    },
];

export interface TrustEvaluation {
    name: string;
    who: string;
    status: 'In progress' | 'Planned';
}

export const TRUST_EVALUATIONS: TrustEvaluation[] = [
    { name: 'Application security testing', who: 'DYI team', status: 'In progress' },
    { name: 'Performance and stress testing', who: 'DYI team', status: 'In progress' },
    { name: 'Patent attorney evaluation of AI output', who: 'Outside patent attorneys', status: 'Planned' },
    { name: 'Technical architecture review', who: 'Outside engineer', status: 'Planned' },
];

export interface TrustDocument {
    name: string;
    availability: string;
    action:
        | { kind: 'link'; label: 'View'; href: string }
        | { kind: 'print'; label: 'Print or save' }
        | { kind: 'email'; label: 'Email us'; subject: string };
}

export const TRUST_DOCUMENTS: TrustDocument[] = [
    { name: 'Privacy Policy', availability: 'Public', action: { kind: 'link', label: 'View', href: '/privacy/' } },
    { name: 'Terms of Service', availability: 'Public', action: { kind: 'link', label: 'View', href: '/terms/' } },
    {
        name: 'Starter and Compliance Pro controls',
        availability: 'Public',
        action: { kind: 'link', label: 'View', href: '/pricing/' },
    },
    {
        name: 'Subprocessor list',
        availability: 'On this page',
        action: { kind: 'link', label: 'View', href: '#subprocessors' },
    },
    { name: 'Trust Center overview (PDF)', availability: 'Public', action: { kind: 'print', label: 'Print or save' } },
    {
        name: 'Security questionnaire responses',
        availability: 'On request',
        action: { kind: 'email', label: 'Email us', subject: 'DYI security questionnaire' },
    },
    {
        name: 'Architecture walkthrough call',
        availability: 'By arrangement',
        action: { kind: 'email', label: 'Email us', subject: 'DYI architecture walkthrough' },
    },
];

export const TRUST_UPDATES = [
    {
        iso: '2026-12-25',
        label: 'Dec 25, 2026',
        text: 'Trust Center published: workspace controls, AI processing and service providers.',
    },
] as const;

export function mailto(address: string, subject?: string): string {
    return subject ? `mailto:${address}?subject=${encodeURIComponent(subject)}` : `mailto:${address}`;
}
