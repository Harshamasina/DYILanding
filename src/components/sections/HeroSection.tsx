import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { BookDemoButton } from '@/components/ui/BookDemoModal';
import { HeroAmbience } from '@/components/ui/HeroAmbience';
import { HeroProductFigure } from '@/components/ui/HeroProductWindow';
import { SectionMark } from '@/components/ui/SectionMark';
import { StatsSection, HOME_STATS } from '@/components/sections/StatsSection';
import { PatentLifecycleSection } from '@/components/sections/PatentLifecycleSection';
import { FileSearch } from 'lucide-react';
import { SEARCH_APP_URL } from '@/lib/constants';

export function HeroSection() {
    return (
        <>
            {/* Hero: one centred column (label, heading, one sentence, the
                actions), then the product figure. The copy is kept
                short so the product window starts inside the first screen on
                desktop. The top padding clears the fixed navbar. */}
            <section
                id="hero"
                aria-label="Hero"
                className="relative overflow-hidden pt-24 pb-10 sm:pt-28 sm:pb-12 lg:pt-30 lg:pb-16"
            >
                <HeroAmbience edge="bottom" />
                <Container className="relative z-10">
                    <div className="mx-auto max-w-4xl text-center">
                        <SectionMark numbered={false} className="justify-center">
                            For IP law firms and pharma patent teams
                        </SectionMark>
                        <h1
                            className="mt-5 text-balance text-[2.375rem] font-bold leading-[1.08] tracking-tight text-text-primary sm:text-5xl lg:text-6xl xl:text-[4.25rem]"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            IP Management Software{' '}
                            <span className="accent-amend text-primary sm:block">
                                for the Whole Patent Lifecycle
                            </span>
                        </h1>
                        <p
                            className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-text-secondary sm:mt-6 sm:text-lg"
                            style={{ fontFamily: 'var(--font-body)' }}
                        >
                            Patent docketing, prior art search, AI-assisted drafting, and
                            office action response in one connected, audit-trailed
                            workspace, built for law firms and IP teams.
                        </p>

                        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                            <BookDemoButton size="lg" className="w-full justify-center whitespace-nowrap sm:w-auto sm:px-7 sm:py-3.5 sm:text-base">
                                Book a Product Demo
                            </BookDemoButton>
                            <Button href={SEARCH_APP_URL} newTab hideExternalGlyph variant="outline" size="lg" className="w-full justify-center whitespace-nowrap sm:w-auto sm:px-7 sm:py-3.5 sm:text-base">
                                <FileSearch className="h-5 w-5" />
                                Try Patent Search Free
                            </Button>
                        </div>
                    </div>

                    {/* Product figure: the product window on a drafting-paper
                        frame, with live popups at its corners. */}
                    <div className="mt-10 sm:mt-12">
                        <HeroProductFigure />
                    </div>

                    {/* Proof row: the platform's figures, straight under the
                        product, where a customer logo strip would sit. The
                        top margin clears the popups that hang below the
                        figure on laptop widths. */}
                    <StatsSection embedded stats={HOME_STATS} className="mt-10 sm:mt-12 lg:mt-16" />
                </Container>
            </section>

            {/* The patent lifecycle, joined to the hero above by a short spine. The animated dashboard that used to open this
                section now lives inside the hero's product window.

                relative + overflow-hidden host the matching top-corner
                HeroAmbience quarter-circles, which combine with the
                hero's bottom-corner pair into full half-circles
                straddling the section boundary. */}
            <section
                id="hero-dashboard"
                className="relative overflow-hidden pt-2 pb-10 sm:pb-14 lg:pt-4 lg:pb-16"
            >
                <HeroAmbience edge="top" />
                <Container className="relative z-10">
                    <PatentLifecycleSection />
                </Container>
            </section>
        </>
    );
}
