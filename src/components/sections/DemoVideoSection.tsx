import { Container } from '@/components/ui/Container';
import { DemoVideoJsonLd } from '@/components/seo/DemoVideoJsonLd';
import { DemoVideoShowcase } from '@/components/ui/DemoVideoShowcase';

/**
 * Inline product demo. It sits directly under the patent lifecycle and reads
 * as its second half: the lifecycle names the five stages, the film shows
 * them working together. For that reason it carries no heading, no section
 * mark and no node on the tree spine, and the spine itself starts below it;
 * Features is the first numbered section.
 *
 * The id stays: the VideoObject JSON-LD and the sticky watch-demo pill both
 * point at #demo-video. The video itself only loads when a trigger opens the
 * shared modal, so this ships a poster and four chapter buttons (cheap
 * markup) plus the JSON-LD, within the page's performance budget.
 */
export function DemoVideoSection() {
    return (
        <section
            id="demo-video"
            aria-label="Product demo"
            className="relative overflow-hidden bg-page-bg pt-6 pb-16 lg:pt-8 lg:pb-20"
        >
            {/* Subtle background pattern, matches ImportSection */}
            <div
                className="absolute inset-0 opacity-[0.02]"
                style={{
                    backgroundImage:
                        'radial-gradient(circle at 1px 1px, var(--primary) 1px, transparent 0)',
                    backgroundSize: '32px 32px',
                }}
            />

            <DemoVideoJsonLd />

            <Container className="relative">
                <DemoVideoShowcase />
            </Container>
        </section>
    );
}
