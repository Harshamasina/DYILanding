import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { BookDemoButton } from '@/components/ui/BookDemoModal';
import { AnimatedOfficeActionFlow } from '@/components/ui/AnimatedOfficeActionFlow';
import { FadeIn } from '@/components/motion/FadeIn';
import { OFFICE_ACTIONS_PAGE_URL } from '@/lib/constants';
import { SectionMark } from '@/components/ui/SectionMark';
import { FigureRow, FIGURE_SCREEN_HEIGHT } from '@/components/ui/FigureRow';
import type { ReferenceItem } from '@/components/ui/ReferenceList';

/* Office Actions section, set like a Features row: a one-line lead, then the
   notes as an accordion beside the animated screen on the dotted frame. The
   screen sits on the left on desktop so the product sections alternate.

   Claims follow the office actions page fact-check: USPTO only today, EP
   planned, drafting aids gated. The fifth note carries that scope, which the
   old coverage line stated. */

const OA_CARDS: ReferenceItem[] = [
    {
        title: 'One-Click Issue Map',
        description: 'Grounds of rejection, affected claims, and cited references are read from the action once an attorney confirms the documents.',
    },
    {
        title: 'Source-Checked Claim Charts',
        description: 'Every limitation is charted against its cited passages, and each quotation is matched to the source text before it is stored.',
    },
    {
        title: 'Supported Claim Amendments',
        description: 'Choose a strategy for every issue, amend the claim listing, and link inserted words to the application as filed.',
    },
    {
        title: 'Attorney Sign-Off and Approval',
        description: 'An attorney signs the analysis, and the response is approved by an attorney who did not last revise it, then locked.',
    },
    {
        title: 'USPTO Coverage Today',
        description: 'Built for USPTO office actions today: replies under 37 CFR 1.111 and amendments after final under 37 CFR 1.116, with EP planned next. AI drafting aids depend on capability availability and workspace policy.',
    },
];

export function OfficeActionSection() {
    return (
        <section id="office-actions" aria-label="Office Action Analysis and Response" className="relative overflow-hidden py-24 lg:py-32">
            <Container>
                <SectionMark id="tree-office-actions" className="mb-6">
                    Office Actions
                </SectionMark>
                <FadeIn treeNode="tree-office-actions">
                    <div className="mb-12 max-w-3xl lg:mb-16">
                        <h2 className="text-3xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-4xl lg:text-5xl">
                            Office Action Analysis and <span className="accent-amend">Response Drafting</span>
                        </h2>
                        <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                            Map every rejection in a USPTO office action to the claims, limitations,
                            and cited passages behind it, then build the response on the signed
                            analysis.
                        </p>
                    </div>
                </FadeIn>

                <FigureRow
                    heading="From Examiner Rejection to an Attorney-Approved Response"
                    items={OA_CARDS}
                    figureSide="left"
                    actions={
                        <>
                            <BookDemoButton topic="office action analysis and response" size="sm">
                                Book an Office Action Demo
                            </BookDemoButton>
                            <Button href={OFFICE_ACTIONS_PAGE_URL} variant="link" size="sm">
                                View Office Action Features
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Button>
                        </>
                    }
                >
                    <AnimatedOfficeActionFlow heightClass={FIGURE_SCREEN_HEIGHT} />
                </FigureRow>
            </Container>
        </section>
    );
}
