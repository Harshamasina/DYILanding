import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buildMetadata } from '@/lib/metadata';
import { PRICING_FAQ_ITEMS } from '@/lib/faq-data';
import { Container } from '@/components/ui/Container';
import { BookDemoButton } from '@/components/ui/BookDemoModal';
import { HeroAmbience } from '@/components/ui/HeroAmbience';
import { FadeIn } from '@/components/motion/FadeIn';
import { SectionMark } from '@/components/ui/SectionMark';
import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { PricingPlans } from '@/components/sections/PricingPlans';
import { ComplianceControls } from '@/components/sections/ComplianceSection';
import { PricingJsonLd } from '@/components/seo/PricingJsonLd';

export const metadata: Metadata = buildMetadata({
    title: 'IP Management Software Pricing and Plans',
    description:
        'Design Your Invention pricing: Starter is free during private beta. Compliance Pro adds FDA 21 CFR Part 11-aligned controls, e-signatures and SSO.',
    path: '/pricing/',
    ogKey: 'pricing',
});

export default function PricingPage() {
    return (
        <main id="main-content" className="min-w-0 overflow-x-hidden">
            {/* 1. Hero: short on purpose, so both plans start in the first
                screen. */}
            <section className="relative overflow-hidden bg-page-bg-alt pt-24 pb-8 sm:pt-28 sm:pb-10">
                <HeroAmbience edge="bottom" />
                <Container className="relative z-10">
                    <nav aria-label="Breadcrumb" className="mb-6">
                        <ol className="flex items-center gap-2 text-sm text-text-muted [font-family:var(--font-body)]">
                            <li>
                                <Link href="/" className="transition-colors hover:text-primary">
                                    Home
                                </Link>
                            </li>
                            <li aria-hidden="true">/</li>
                            <li className="font-medium text-text-primary">Pricing</li>
                        </ol>
                    </nav>

                    <div className="max-w-4xl">
                        <SectionMark numbered={false}>Plans</SectionMark>
                        <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-4xl lg:text-5xl">
                            IP Management Software Pricing That{' '}
                            <span className="accent-amend text-primary">Scales With Your Portfolio</span>
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary [font-family:var(--font-body)] sm:text-lg">
                            Starter is free during private beta. Compliance Pro adds FDA 21 CFR Part
                            11-aligned controls for regulated teams, with tailored pricing.
                        </p>
                    </div>
                </Container>
            </section>

            {/* 2. The plans, on the same column as the hero copy. Paired with
                the hero's edge="bottom" ambience: edge="top" here completes
                the half-circles across the boundary, and the shared
                bg-page-bg-alt removes the seam. The plan names are the
                page's first h2s. */}
            <section id="plans" aria-label="Plans" className="relative overflow-hidden bg-page-bg-alt pt-2 pb-16 sm:pb-20 lg:pb-24">
                <HeroAmbience edge="top" />
                <Container className="relative z-10">
                    <PricingPlans />
                </Container>
            </section>

            {/* 3. What Compliance Pro adds: the six Part 11-aligned controls */}
            <ComplianceControls />

            {/* 4. Pricing questions and the closing invitation, one white
                section. */}
            <section id="pricing-faq" className="bg-page-bg pt-4 pb-20 lg:pb-24">
                <Container>
                    <FadeIn>
                        <div className="mx-auto max-w-3xl text-center">
                            <h2 className="text-3xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-4xl">
                                Pricing and Plan Questions
                            </h2>
                            <Link
                                href="/faq/"
                                className="group mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-dark [font-family:var(--font-body)]"
                            >
                                View all frequently asked questions
                                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                            </Link>
                        </div>
                    </FadeIn>
                    <FadeIn delay={0.1} className="mt-8 min-w-0 lg:mt-10">
                        <FaqAccordion items={PRICING_FAQ_ITEMS} />
                    </FadeIn>

                    <FadeIn delay={0.1}>
                        <div className="mx-auto mt-16 max-w-2xl text-center lg:mt-20">
                            <h2 className="text-2xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-3xl lg:text-4xl">
                                Not Sure Which Plan Fits?
                            </h2>
                            <p className="mt-4 text-base leading-relaxed text-text-secondary [font-family:var(--font-body)] sm:text-lg">
                                Book a walkthrough and we will share current pricing for your team.
                            </p>
                            <div className="mt-8 flex justify-center">
                                <BookDemoButton topic="pricing and plans" size="lg" className="w-full justify-center sm:w-auto">
                                    Book a Demo
                                </BookDemoButton>
                            </div>
                        </div>
                    </FadeIn>
                </Container>
            </section>

            <PricingJsonLd />
        </main>
    );
}
