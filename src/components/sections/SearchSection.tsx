import { FileSearch, ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { AnimatedPriorArtSearch } from '@/components/ui/AnimatedPriorArtSearch';
import { Button } from '@/components/ui/Button';
import { FadeIn } from '@/components/motion/FadeIn';
import { SEARCH_APP_URL, PATENT_SEARCH_PAGE_URL } from '@/lib/constants';
import { SectionMark } from '@/components/ui/SectionMark';
import { FigureRow, FIGURE_SCREEN_HEIGHT } from '@/components/ui/FigureRow';
import type { ReferenceItem } from '@/components/ui/ReferenceList';

/* Patent Search section, set like a Features row: a one-line lead, then the
   notes as an accordion beside the animated screen on the dotted frame.

   The mockup depicts the in-platform search (its chrome reads
   app.designyourinvention.com). The free public tool the primary button
   opens is a separate surface with its own data source, so the copy keeps
   the two apart. Points follow the /patent-search/ page, which holds the
   confirmed scope. */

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
    {
        title: 'Saved to the Patent Family',
        description: "Save a patent from the results or from any tab of its record. It joins the family with a relevance score, beside the family's other references.",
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
                <SectionMark id="tree-search" className="mb-6">
                    Prior Art Search
                </SectionMark>
                <FadeIn treeNode="tree-search">
                    <div className="mb-12 max-w-3xl lg:mb-16">
                        <h2 className="text-3xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-4xl lg:text-5xl">
                            Prior Art Search, Connected to{' '}
                            <span className="accent-amend">Your Patent Families</span>
                        </h2>
                        <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                            Search patents across 100+ patent authorities, scientific papers and
                            clinical trials from one screen, then save what matters to the patent
                            family.
                        </p>
                    </div>
                </FadeIn>

                <FigureRow
                    heading="Search Prior Art the Way Your Team Works"
                    items={CAPABILITY_POINTS}
                    figureSide="left"
                    actions={
                        <>
                            <Button href={SEARCH_APP_URL} newTab size="sm">
                                <FileSearch className="h-4 w-4" aria-hidden="true" />
                                Try Patent Search Free
                            </Button>
                            <Button href={PATENT_SEARCH_PAGE_URL} variant="link" size="sm">
                                Explore Prior Art Search
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Button>
                        </>
                    }
                >
                    {/* The in-app search, not the free public tool the first
                        button opens. */}
                    <AnimatedPriorArtSearch heightClass={FIGURE_SCREEN_HEIGHT} />
                </FigureRow>
            </Container>
        </section>
    );
}
