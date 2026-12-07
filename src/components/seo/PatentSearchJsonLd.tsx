import { SITE_URL, SITE_NAME } from '@/lib/constants';
import type { FaqItem } from '@/lib/faq-data';

/**
 * Page-level structured data for /patent-search/:
 *   - SoftwareApplication (the prior-art search inside the platform)
 *   - BreadcrumbList (Home > Patent Search)
 *   - FAQPage (drives rich-snippet eligibility for the on-page FAQ)
 *
 * Mirrors the JSON-LD pattern used by the other feature pages. The page now
 * sells the in-platform search, so the free public tool's price-0 offer and
 * feature list no longer belong here. Scope matches the page copy: US
 * description search, trials in drug-discovery workspaces.
 */
const PAGE_URL = `${SITE_URL}/patent-search/`;

const softwareApplicationSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${SITE_NAME} Prior Art Search`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: PAGE_URL,
    description:
        'Prior art search across patents, scientific papers, and clinical trials, built into an IP management platform. Search patents seven ways, build Boolean queries as concepts, search the description text of US patents, read every record in place, and save references to the patent family.',
    featureList: [
        'Seven patent search modes: title and abstract, title, abstract and claims, claims, inventor, applicant, publication number, and compound',
        'Concept builder for Boolean queries, with synonyms, exclusions, and proximity',
        'Paste a claim or abstract as the query',
        'Full-text description search of US publications from 2006, with the matched passage on each result',
        'Descriptions read in place for US, EP, WO, and 14 more offices',
        'Patent record tabs: overview, claims, description, citations, similar patents, compounds, and clinical trials',
        'Scientific paper search across 320M+ scholarly works from OpenAlex',
        'Clinical trial search across 600,000+ studies from ClinicalTrials.gov in drug-discovery workspaces',
        'Automated novelty search from the invention brief',
        'Save patents and papers to a patent family, with an append-only audit trail',
    ],
};

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Patent Search', item: PAGE_URL },
    ],
};

export function PatentSearchJsonLd({ faq }: { faq: FaqItem[] }) {
    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
            },
        })),
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
        </>
    );
}
