import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { AnimatedAiDraftGeneration } from '@/components/ui/AnimatedAiDraftGeneration';
import { BookDemoButton } from '@/components/ui/BookDemoModal';
import { FadeIn } from '@/components/motion/FadeIn';
import { SectionMark } from '@/components/ui/SectionMark';
import { FigureRow, FIGURE_SCREEN_HEIGHT } from '@/components/ui/FigureRow';
import type { ReferenceItem } from '@/components/ui/ReferenceList';

/* AI Drafting section, set like a Features row: a one-line lead, then the
   notes as an accordion beside the animated screen on the dotted frame.

   The AI drafting page is the source of truth for the jurisdiction list: all
   eleven offices named in the second note ship today. The fifth note carries
   what the old safeguards line said, so the confidentiality and
   prompt-injection points stay on the page. */

const DRAFTING_CARDS: ReferenceItem[] = [
    {
        title: 'First Draft in Under 5 Minutes',
        description: 'Select prior art references, describe your invention, and generate a full patent specification.',
    },
    {
        title: 'Jurisdiction-Specific Drafting Guidance',
        description: 'Configurable drafting guidance and templates for the production set (US, EP, IN, PCT/WO, JP, CN, GB, KR, CA, AU, and BR) are applied to every generation.',
    },
    {
        title: 'Mandatory Attorney Review',
        description: 'Every AI-generated draft includes a disclaimer and requires human sign-off before filing.',
    },
    {
        title: 'Version Control & Append-Only Snapshots',
        description: 'Generate V1, review, add instructions, regenerate V2. Each version is kept as a separate, non-editable record.',
    },
    {
        title: 'Confidential AI Processing',
        description: 'Generation runs on enterprise Claude models from Anthropic, configured for confidential business workflows, with layered prompt-injection defense and an audit trail on every draft.',
    },
];

export function AiDraftingSection() {
    return (
        <section
            id="ai-drafting"
            className="relative overflow-hidden py-24 lg:py-32"
        >
            <Container>
                <SectionMark id="tree-ai" className="mb-6">
                    AI Drafting
                </SectionMark>
                <FadeIn treeNode="tree-ai">
                    <div className="mb-12 max-w-3xl lg:mb-16">
                        <h2 className="text-3xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-4xl lg:text-5xl">
                            AI-Powered{' '}
                            <span className="accent-amend">Patent Drafting</span>
                        </h2>
                        <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                            Turn the prior art you have selected into a structured first draft
                            for attorney review in under 5 minutes.
                        </p>
                    </div>
                </FadeIn>

                <FigureRow
                    heading="From Prior Art to First Draft, With Attorney Review Built In"
                    items={DRAFTING_CARDS}
                    actions={
                        <>
                            <BookDemoButton topic="AI patent drafting" size="sm">
                                Book a Drafting Demo
                            </BookDemoButton>
                            <Button href="/ai-patent-drafting/" variant="link" size="sm">
                                View AI Drafting Features
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Button>
                        </>
                    }
                >
                    <AnimatedAiDraftGeneration heightClass={FIGURE_SCREEN_HEIGHT} />
                </FigureRow>
            </Container>
        </section>
    );
}
