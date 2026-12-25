import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { FadeIn } from '@/components/motion/FadeIn';
import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { HOME_FAQ_ITEMS } from '@/lib/faq-data';
import { SectionMark } from '@/components/ui/SectionMark';

export function FaqSection() {
    return (
        <section id="faq" className="bg-page-bg-alt py-20 lg:py-24">
            <Container>
                <SectionMark id="tree-faq" className="mb-6">
                    FAQ
                </SectionMark>

                {/* One centred column: heading, the link to the full FAQ,
                    then the questions under it. */}
                <FadeIn treeNode="tree-faq">
                    <div className="mx-auto max-w-3xl text-center">
                        <h2
                            className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            Frequently Asked Questions
                        </h2>
                        {/* The homepage shows a curated subset; the rest are
                            on the FAQ page. */}
                        <Link
                            href="/faq/"
                            className="group mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-dark"
                            style={{ fontFamily: 'var(--font-body)' }}
                        >
                            View all frequently asked questions
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                    </div>
                </FadeIn>

                <FadeIn treeNode="tree-faq" delay={0.1} className="mt-8 min-w-0 lg:mt-10">
                    <FaqAccordion items={HOME_FAQ_ITEMS} />
                </FadeIn>
            </Container>
        </section>
    );
}
