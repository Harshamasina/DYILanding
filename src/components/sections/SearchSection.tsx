import { FileSearch, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { AnimatedPriorArtSearch } from '@/components/ui/AnimatedPriorArtSearch';
import { MockupHalo } from '@/components/ui/MockupHalo';
import { DeferredMount } from '@/components/motion/DeferredMount';
import { Button } from '@/components/ui/Button';
import { FadeIn } from '@/components/motion/FadeIn';
import { SEARCH_APP_URL, PATENT_SEARCH_PAGE_URL } from '@/lib/constants';
import { SectionMark } from '@/components/ui/SectionMark';
import { ReferenceList, type ReferenceItem } from '@/components/ui/ReferenceList';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Patent Search section.

   Narrative: "This is the prior art search built into our platform, across
   patents, papers and trials, saved straight to the family. Need a quick
   lookup? The free public tool needs no account." The mockup depicts the
   in-platform search (its chrome reads app.designyourinvention.com). The
   free public tool the primary button opens is a separate surface with its
   own data source, so the copy keeps the two apart. Points follow the
   /patent-search/ page, which holds the confirmed scope.
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const CAPABILITY_POINTS: ReferenceItem[] = [
    {
        title: 'Seven Search Modes',
        description: 'Title and abstract, claims, inventor, applicant, publication number and compound, across 100+ patent authorities.',
    },
    {
        title: 'Boolean Without the Syntax',
        description: 'Build the query as concepts with their synonyms, or paste a claim and the search picks out the subject words.',
    },
    {
        title: 'Full-Text Description Search',
        description: 'Search inside the description of US patents from 2006, with the matched passage shown on every result.',
    },
    {
        title: 'Papers and Clinical Trials',
        description: '320M+ scholarly works from OpenAlex and, in drug-discovery workspaces, 600,000+ studies from ClinicalTrials.gov.',
    },
];

export function SearchSection() {
    return (
        <section
            id="patent-search"
            aria-label="Prior Art Search"
            className="relative overflow-hidden py-24 lg:py-32"
        >
            <Container>
                {/* ── Section Heading ── */}
                <SectionMark id="tree-search" className="mb-6">
                    Prior Art Search
                </SectionMark>
                <FadeIn treeNode="tree-search">
                    <div className="max-w-3xl mb-12 lg:mb-16">
                        <h2
                            className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            Prior Art Search, Connected to{' '}
                            <span className="accent-amend">Your Patent Families</span>
                        </h2>
                        <p
                            className="mt-4 max-w-[40rem] text-lg text-text-secondary leading-relaxed"
                            style={{ fontFamily: 'var(--font-body)' }}
                        >
                            Search patents across 100+ patent authorities, scientific papers and
                            clinical trials from one search screen, then save the references that
                            matter straight to the patent family. Need a quick lookup first? Our free
                            public patent search needs no account.
                        </p>
                    </div>
                </FadeIn>

                {/* ── Mockup (left) + Copy (right) ── */}
                <div className="figure-group grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <FadeIn delay={0.1}>
                        <DeferredMount className="relative w-full h-[440px] sm:h-[480px] lg:h-[520px]">
                            <MockupHalo>
                                <AnimatedPriorArtSearch />
                            </MockupHalo>
                            {/* 302 the search bar, 304 the search mode menu, 306 the result list. */}
                        </DeferredMount>
                        {/* Honesty label: the mockup is the in-app search
                            (its chrome reads app.designyourinvention.com),
                            not the free public tool the CTA opens. */}
                    </FadeIn>
                    <FadeIn delay={0.2}>
                        <div>
                            <h3
                                className="text-2xl font-bold text-text-primary sm:text-3xl"
                                style={{ fontFamily: 'var(--font-display)' }}
                            >
                                Search Prior Art the Way Your Team Works
                            </h3>
                            <p
                                className="mt-3 text-text-secondary leading-relaxed"
                                style={{ fontFamily: 'var(--font-body)' }}
                            >
                                The prior art search inside Design Your Invention sits in the same
                                workflow as your portfolio: build the query, read every record in
                                place, and carry what you find into drafting.
                            </p>

                            <ReferenceList items={CAPABILITY_POINTS} titleAs="p" className="mt-4" />

                            <div className="mt-8 flex flex-col sm:flex-row gap-3">
                                <Button
                                    href={SEARCH_APP_URL}
                                    newTab
                                    size="md"
                                    className="justify-center"
                                >
                                    <FileSearch className="w-4 h-4" />
                                    Try Patent Search Free
                                </Button>
                                <Button
                                    href={PATENT_SEARCH_PAGE_URL}
                                    variant="link"
                                    size="md"
                                    className="justify-center"
                                >
                                    Explore Prior Art Search
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Button>
                            </div>
                        </div>
                    </FadeIn>
                </div>
            </Container>
        </section>
    );
}
