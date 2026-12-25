import { SITE_URL } from '@/lib/constants';
import { TRUST_AI_FACTS, TRUST_CERTIFICATION_FACT, TRUST_UPDATED } from '@/lib/trust-data';

/**
 * Page-level structured data for /trust/:
 *   - BreadcrumbList (Home > Trust Center)
 *   - WebPage with the date the page was last revised
 *   - FAQPage (the AI data handling and certification questions on the page)
 *
 * No certification, award or rating is asserted: none has been issued.
 */
const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Trust Center', item: `${SITE_URL}/trust/` },
    ],
};

const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Design Your Invention Trust Center',
    url: `${SITE_URL}/trust/`,
    dateModified: TRUST_UPDATED.iso,
    about: 'Security controls, AI data handling, subprocessors and compliance scope of Design Your Invention IP management software',
};

const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [...TRUST_AI_FACTS, TRUST_CERTIFICATION_FACT].map((fact) => ({
        '@type': 'Question',
        name: fact.question,
        acceptedAnswer: {
            '@type': 'Answer',
            text: fact.answer,
        },
    })),
};

export function TrustJsonLd() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        </>
    );
}
