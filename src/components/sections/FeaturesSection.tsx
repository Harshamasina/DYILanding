import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { AnimatedFamiliesTable } from '@/components/ui/AnimatedFamiliesTable';
import { AnimatedCalendar } from '@/components/ui/AnimatedCalendar';
import { FigureFrame } from '@/components/ui/FigureFrame';
import { DeferredMount } from '@/components/motion/DeferredMount';
import { FadeIn } from '@/components/motion/FadeIn';
import { SectionMark } from '@/components/ui/SectionMark';
import { type ReferenceItem } from '@/components/ui/ReferenceList';
import { ReferenceAccordion } from '@/components/ui/ReferenceAccordion';

type MockupType = 'families' | 'calendar';

/* Each screen sits on the same dotted frame as the hero's product window.
   The frame's margin (12, 16, 20px) comes out of the screen's own height,
   so a framed figure is exactly as tall as the bare screen was (families
   440/480/520, calendar 520/540/560) and still lines up with its notes. */
const FRAME_PADDING = 'p-3 sm:p-4 lg:p-5';
const SCREEN_HEIGHT: Record<MockupType, string> = {
    families: 'h-[416px] sm:h-[448px] lg:h-[480px]',
    calendar: 'h-[496px] sm:h-[508px] lg:h-[520px]',
};

interface FeatureRow {
    heading: string;
    headingAccent: string;
    features: ReferenceItem[];
    mockup: MockupType;
    caption: string;
    mockupSide: 'left' | 'right';
    ctaLabel: string;
    ctaHref: string;
}

/* Two figures, five notes each, which makes a column of notes as tall as
   the figure beside it. The notes are an accordion: all five titles
   show, one description is open at a time, and every description stays in
   the markup for crawlers. */
const FEATURE_ROWS: FeatureRow[] = [
    {
        mockupSide: 'right',
        mockup: 'families',
        caption: 'Patent family docket',
        heading: 'See Every Patent Family, From Provisional to National Phase',
        headingAccent: '',
        ctaLabel: 'View patent docketing features',
        ctaHref: '/docketing/',
        features: [
            {
                title: 'Patent Docketing',
                description:
                    'Track every application, deadline, status, and jurisdiction across PRV, PCT, NPE, and national phase cases in one audit-first docket.',
            },
            {
                title: 'Family Management',
                description:
                    'See how provisionals, PCTs, continuations, and national phases connect in one visual family tree.',
            },
            {
                title: 'Family Completeness Scoring',
                description:
                    'Each family gets a 0 to 100 data-completeness score across family fields, child coverage, and child quality, so you can see which records still need work.',
            },
            {
                title: 'Branded PDF Reports',
                description:
                    'Turn the live docket into a client-ready PDF with your branding, stamped with a report ID and SHA-256 checksum verifiable against the audit log.',
            },
            {
                title: 'Loss of Exclusivity Timeline',
                description:
                    'Link drug products to their patent wall and regulatory floor, and see the combined protection horizon with a live what-if for annuity decisions.',
            },
        ],
    },
    {
        mockupSide: 'left',
        mockup: 'calendar',
        caption: 'Deadline calendar',
        heading: 'Surface Every Patent Deadline Before It Becomes Urgent',
        headingAccent: '',
        ctaLabel: 'View deadline and fee tracking',
        ctaHref: '/docketing/',
        features: [
            {
                title: 'Computed Deadlines',
                description:
                    'Supported PCT and U.S. office-action deadlines are calculated from recorded case events under versioned, cited rules, and every date shows its work.',
            },
            {
                title: 'Deadline Risk Scoring',
                description:
                    'Every deadline gets a 0 to 100 score from time pressure, type severity, overdue cascade, and assignment gap: red at 70 or higher, amber at 40 or higher.',
            },
            {
                title: 'Office Action Tracking',
                description:
                    'Track response deadlines with urgency color coding: green for on track, amber for due soon, red for overdue.',
            },
            {
                title: 'Fee Management',
                description:
                    'Multi-currency annuity and patent fee tracking with grace periods and date-accurate FX rollups across the whole portfolio.',
            },
            {
                title: 'Proactive Digests and Calendar Feeds',
                description:
                    'Risk-sorted daily deadline digests, a weekly stale-alert hygiene report, and private read-only feeds for Outlook, Google, and Apple Calendar.',
            },
        ],
    },
];

function FeatureRowBlock({ row, index }: { row: FeatureRow; index: number }) {
    const heading = (
        <FadeIn delay={index * 0.15}>
            <h3
                className="text-2xl font-bold text-text-primary sm:text-3xl mb-4 lg:mb-6"
                style={{ fontFamily: 'var(--font-display)' }}
            >
                {row.heading}
            </h3>
        </FadeIn>
    );

    const cardsColumn = (
        <div className="flex h-full min-w-0 flex-col lg:justify-center">
            {heading}
            <ReferenceAccordion items={row.features} titleAs="h4" baseDelay={index * 0.15} />
            <FadeIn delay={index * 0.15 + row.features.length * 0.08}>
                <div className="mt-6 pl-15">
                    <Button
                        href={row.ctaHref}
                        variant="outline"
                        size="sm"
                        className="group/cta"
                    >
                        {row.ctaLabel}
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                    </Button>
                </div>
            </FadeIn>
        </div>
    );

    const mockup = (
        <FadeIn delay={index * 0.15 + 0.1} className={`h-full min-w-0 ${row.mockupSide === 'left' ? 'lg:order-first' : ''}`}>
            <div className="flex flex-col items-center justify-center h-full">
                <FigureFrame className={FRAME_PADDING}>
                    <DeferredMount className={`relative w-full ${SCREEN_HEIGHT[row.mockup]}`}>
                        {row.mockup === 'families'
                            ? <AnimatedFamiliesTable heightClass={SCREEN_HEIGHT.families} />
                            : <AnimatedCalendar heightClass={SCREEN_HEIGHT.calendar} />}
                    </DeferredMount>
                </FigureFrame>
            </div>
        </FadeIn>
    );

    return (
        /* One grid for every width, so the heading, notes and figure are in
           the page once: notes then figure on phones, two columns on
           desktop with the figure on the side the row asks for. Stretch
           keeps the notes centred against the figure's height. */
        <div className="figure-group grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-stretch lg:gap-12">
            {cardsColumn}
            {mockup}
        </div>
    );
}

export function FeaturesSection() {
    return (
        <section
            id="features"
            className="relative overflow-hidden pt-16 pb-24 lg:pt-20 lg:pb-32"
        >
            <Container>
                {/* Section Heading */}
                <SectionMark id="tree-features" className="mb-6">
                    Docketing
                </SectionMark>
                <FadeIn treeNode="tree-features">
                    <div className="max-w-2xl mb-16 lg:mb-20">
                        <h2
                            className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl"
                            style={{ fontFamily: 'var(--font-display)' }}
                        >
                            Everything Your Patent Team Needs,{' '}
                            <span className="accent-amend">
                                From Filing to Grant
                            </span>
                        </h2>
                        <p
                            className="mt-4 max-w-[40rem] text-lg text-text-secondary leading-relaxed"
                            style={{ fontFamily: 'var(--font-body)' }}
                        >
                            Patent docketing, family management, and fee and deadline
                            tracking in one place, for patent attorneys, IP managers,
                            and pharma teams.
                        </p>
                    </div>
                </FadeIn>

                {/* Alternating Feature Rows */}
                <div className="space-y-20 lg:space-y-28">
                    {FEATURE_ROWS.map((row, i) => (
                        <FeatureRowBlock key={i} row={row} index={i} />
                    ))}
                </div>
            </Container>
        </section>
    );
}
