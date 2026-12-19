import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { FadeIn } from '@/components/motion/FadeIn';
import { BookDemoButton } from '@/components/ui/BookDemoModal';
import { SectionMark } from '@/components/ui/SectionMark';
import { ImportScreens } from '@/components/ui/ImportScreens';

export function ImportSection() {
    return (
        <section id="import" className="pt-8 pb-24 lg:pt-12 lg:pb-32 bg-page-bg relative overflow-hidden">
            {/* Subtle background pattern */}
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--primary)_1px,transparent_0)] bg-size-[32px_32px] opacity-[0.02]" />

            <Container className="relative">
                {/* Section Header */}
                <SectionMark id="tree-import" className="mb-6">
                    Portfolio Import
                </SectionMark>

                <FadeIn treeNode="tree-import">
                    <div className="max-w-3xl mb-12 lg:mb-16">
                        <h2
                            className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            Migrate your patent portfolio,{' '}
                            <span className="accent-amend">checked row by row</span>
                        </h2>
                        <p
                            className="mt-4 max-w-[40rem] text-lg text-text-secondary leading-relaxed"
                            style={{ fontFamily: 'var(--font-body)' }}
                        >
                            Upload the spreadsheet you already keep. DYI reads your own columns,
                            shows you every row and what it will become, and writes nothing until
                            you confirm. No re-keying, and no reformatting to fit a template. Or paste
                            your USPTO numbers and build each case from its USPTO record.
                        </p>
                    </div>
                </FadeIn>

                {/* The three steps as tabs beside the app screen for each step.
                    The screen changes only when the visitor chooses a step. */}
                <FadeIn treeNode="tree-import" delay={0.1}>
                    <ImportScreens />
                </FadeIn>

                {/* The migration offer: what an IP team asks first when it
                    thinks about switching docketing systems. */}
                <FadeIn treeNode="tree-import" delay={0.15}>
                    <div className="mt-14 grid gap-6 rounded-2xl border border-card-border bg-page-bg-alt px-6 py-7 sm:px-8 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10">
                        <div className="max-w-[44rem]">
                            <p className="text-xl font-bold text-text-primary sm:text-2xl [font-family:var(--font-display)]">
                                Moving from another docketing system?
                            </p>
                            <p className="mt-2 text-base leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                Send us an export from the system you use today. We help you map its
                                columns, you review every row, and nothing is written until you confirm.
                            </p>
                        </div>
                        <BookDemoButton topic="moving our docket to DYI" size="md" className="justify-self-start">
                            Plan your migration
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </BookDemoButton>
                    </div>
                </FadeIn>
            </Container>
        </section>
    );
}
