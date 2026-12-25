import { Container } from '@/components/ui/Container';
import { FadeIn } from '@/components/motion/FadeIn';
import { SecurityMoatDiagram } from '@/components/ui/SecurityMoatDiagram';
import { SectionMark } from '@/components/ui/SectionMark';

export function SecuritySection() {
    return (
        <section id="security" className="bg-navy py-20 lg:py-24">
            <Container>
                <SectionMark id="tree-security" tone="compliance" dark className="mb-6">
                    Security
                </SectionMark>

                {/* The heading rides in the diagram's left column, above the
                    mark, so the six cards sit beside it at xl. */}
                <FadeIn treeNode="tree-security">
                    <SecurityMoatDiagram
                        lead={
                            <div className="max-w-xl">
                                <h2
                                    className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl"
                                    style={{ fontFamily: 'var(--font-display)' }}
                                >
                                    Six Layers of Security for{' '}
                                    <span className="accent-amend decoration-primary-light/80">
                                        Confidential Patent Work
                                    </span>
                                </h2>
                                <p
                                    className="mt-4 text-lg leading-relaxed text-text-on-dark/70"
                                    style={{ fontFamily: 'var(--font-body)' }}
                                >
                                    Every patent record, draft, fee event, and audit log sits
                                    behind six layered controls. Choose a layer to see what it does.
                                </p>
                            </div>
                        }
                    />
                </FadeIn>
            </Container>
        </section>
    );
}
