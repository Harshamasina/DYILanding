import { Container } from '@/components/ui/Container';
import { FadeIn } from '@/components/motion/FadeIn';
import { AnimatedAuditTable } from '@/components/ui/AnimatedAuditTable';
import { DeferredMount } from '@/components/motion/DeferredMount';
import { SectionMark } from '@/components/ui/SectionMark';
import { FigureFrame } from '@/components/ui/FigureFrame';
import { ReferenceAccordion } from '@/components/ui/ReferenceAccordion';
import { COMPLIANCE_ITEMS } from '@/lib/compliance-controls';

/* The audit table inside the dotted frame. The frame's margin (12, 16,
   20px) comes out of it, so the framed figure is 480, 540, then 600px. */
const AUDIT_HEIGHT = 'h-114 sm:h-127 lg:h-140';

/* /pricing/ page: the full account that was the home page's Compliance
   section. The home page carries a ribbon in its place
   (components/ui/ComplianceRibbon.tsx), fed by the same list. Laid out like
   a home page product row: heading and the six controls as an accordion in
   one column, the audit table on the dotted figure frame in the other. One
   grid for every width, so each part is in the page once. */
export function ComplianceControls() {
    return (
        <section
            id="compliance-controls"
            className="relative scroll-mt-20 overflow-hidden bg-page-bg py-20 lg:py-24"
        >
            {/* Amber aurora: amber is the compliance accent (globals.css).
                Centred low on phones, where the audit table stacks under the
                list; behind the table's column from lg. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute top-[68%] left-1/2 h-110 w-150 -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(217,119,6,0.24)_0%,rgba(245,158,11,0.12)_35%,transparent_65%)] blur-[60px] sm:h-130 sm:w-180 lg:hidden" />
                <div className="absolute top-1/2 -right-[8%] hidden -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(217,119,6,0.24)_0%,rgba(245,158,11,0.12)_35%,transparent_65%)] blur-[60px] lg:block lg:h-160 lg:w-220" />
            </div>
            <Container className="relative">
                <div className="figure-group grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-12">
                    <div className="flex h-full min-w-0 flex-col lg:justify-center">
                        <SectionMark tone="compliance" numbered={false} className="mb-6">
                            Included in Compliance Pro
                        </SectionMark>
                        <FadeIn>
                            <h2 className="text-3xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-4xl">
                                FDA 21 CFR Part 11‑Aligned Controls,{' '}
                                <span className="accent-amend">Built In, Not Bolted On</span>
                            </h2>
                            <p className="mt-4 mb-6 max-w-[40rem] text-base leading-relaxed text-text-secondary [font-family:var(--font-body)] sm:text-lg">
                                Capture reasons for change, preserve audit history, require review
                                checkpoints, and keep every edit tied to a user, timestamp, and record.
                            </p>
                        </FadeIn>
                        <ReferenceAccordion items={COMPLIANCE_ITEMS} tone="compliance" titleAs="h3" />
                    </div>

                    <FadeIn delay={0.1} className="h-full min-w-0">
                        <div className="flex h-full flex-col items-center justify-center">
                            <FigureFrame className="p-3 sm:p-4 lg:p-5">
                                <DeferredMount className={`relative w-full ${AUDIT_HEIGHT}`}>
                                    <AnimatedAuditTable heightClass={AUDIT_HEIGHT} />
                                </DeferredMount>
                            </FigureFrame>
                        </div>
                    </FadeIn>
                </div>

                <FadeIn delay={0.1}>
                    <p className="mt-10 max-w-3xl text-[13px] italic leading-relaxed text-text-muted [font-family:var(--font-body)]">
                        Part 11-aligned controls are product capabilities, not a compliance
                        certification. They have not been independently audited, and no SOC 2 report
                        has been issued. Validation and regulatory compliance depend on each
                        organization&rsquo;s intended use, configuration, procedures, and quality
                        system.
                    </p>
                </FadeIn>
            </Container>
        </section>
    );
}
