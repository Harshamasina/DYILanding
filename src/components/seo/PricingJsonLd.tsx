import { SITE_URL } from '@/lib/constants';
import { PRICING_FAQ_ITEMS } from '@/lib/faq-data';

/**
 * Page-level structured data for /pricing/:
 *   - BreadcrumbList (Home > Pricing)
 *   - FAQPage (the pricing questions shown on the page)
 *
 * No offers or price block on purpose. Compliance Pro pricing is not public,
 * so no price or rating is asserted in schema (see the GEO playbook
 * guardrails and CompareJsonLd). Add it only when pricing is real and
 * intended public.
 */
const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Pricing', item: `${SITE_URL}/pricing/` },
    ],
};

const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PRICING_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
        },
    })),
};

export function PricingJsonLd() {
    return (
        <>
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
