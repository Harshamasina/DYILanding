import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Cpu, FileText, Layers, Lock, Mail, PenLine, Printer } from 'lucide-react';
import { buildMetadata } from '@/lib/metadata';
import {
    PRIVACY_EMAIL,
    SECURITY_EMAIL,
    TRUST_AI_FACTS,
    TRUST_AI_STEPS,
    TRUST_CERTIFICATION_FACT,
    TRUST_CONTROL_GROUPS,
    TRUST_DOCUMENTS,
    TRUST_EVALUATIONS,
    TRUST_PUBLIC_SERVICES,
    TRUST_SECTIONS,
    TRUST_SNAPSHOT,
    TRUST_SUBPROCESSORS,
    TRUST_UPDATED,
    TRUST_UPDATES,
    mailto,
    type TrustFact,
} from '@/lib/trust-data';
import { Container } from '@/components/ui/Container';
import { HeroAmbience } from '@/components/ui/HeroAmbience';
import { SectionMark } from '@/components/ui/SectionMark';
import { TrustJsonLd } from '@/components/seo/TrustJsonLd';
import { TrustControls } from './TrustControls';
import { PrintButton, TrustNav } from './TrustNav';

export const metadata: Metadata = buildMetadata({
    title: 'Trust Center: Security and Data Handling',
    description:
        'How Design Your Invention, IP management software for patent teams, protects patent data: security controls, AI data handling, subprocessors, compliance scope.',
    path: '/trust/',
    ogKey: 'trust',
});

const ICONS = { layers: Layers, lock: Lock, cpu: Cpu, file: FileText, pen: PenLine } as const;

const TEXT_LINK =
    'font-semibold text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary';
const TABLE_HEAD =
    'border-b border-card-border px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-secondary [font-family:var(--font-mono)]';
/* Below md a row is a stacked card: each cell is a block with its own label.
   Print always uses the real table, so the labels are hidden there. */
const CELL = 'block px-4 py-1 align-top md:table-cell md:border-b md:border-card-border md:py-3.5';
const CELL_LABEL =
    'mb-0.5 block text-[11px] uppercase tracking-wider text-text-muted [font-family:var(--font-mono)] md:hidden print:hidden';
const ROW = 'block border-b border-card-border py-3 last:border-b-0 md:table-row md:py-0';

/* § 01 on a docket tab beside the section's h2. The number is decoration. */
function SectionHeading({ index, children }: { index: number; children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-3.5">
            <span
                aria-hidden="true"
                className="flex shrink-0 items-baseline gap-1 rounded-[3px] border border-primary/30 bg-primary/[0.04] px-2 pt-1 pb-1.25 leading-none text-primary [font-family:var(--font-display)]"
            >
                <span className="text-[1.375rem]">§</span>
                <span className="text-lg font-semibold tabular-nums">{String(index).padStart(2, '0')}</span>
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-4xl">
                {children}
            </h2>
        </div>
    );
}

function Lead({ children }: { children: React.ReactNode }) {
    return (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary [font-family:var(--font-body)] sm:text-lg">
            {children}
        </p>
    );
}

function Fact({ fact }: { fact: TrustFact }) {
    return (
        <div className="border-t border-card-border py-5 first:border-t-0 print:break-inside-avoid">
            <h3 className="text-xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)]">
                {fact.question}
            </h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                {fact.answer}
            </p>
            {fact.links && (
                <p className="mt-1 flex flex-wrap gap-x-5 text-sm [font-family:var(--font-body)]">
                    {fact.links.map((link) =>
                        link.href.startsWith('/') ? (
                            <Link key={link.href} href={link.href} className={`inline-block py-1 ${TEXT_LINK}`}>
                                {link.label}
                            </Link>
                        ) : (
                            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={`inline-block py-1 ${TEXT_LINK}`}>
                                {link.label}
                                <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                        ),
                    )}
                </p>
            )}
        </div>
    );
}

export default function TrustPage() {
    return (
        /* overflow-x-clip, not hidden: hidden would make main a scroll
           container and stop the "On this page" list from sticking. */
        <main id="main-content" className="min-w-0 overflow-x-clip">
            {/* The control details are collapsed by script. Without it, show them all. */}
            <noscript>
                <style>{'.trust-detail{grid-template-rows:1fr!important;opacity:1!important}'}</style>
            </noscript>

            {/* 1. Hero: what the page is, and the four safeguards a reviewer
                asks about first. */}
            <section className="relative overflow-hidden bg-page-bg-alt pt-24 pb-12 sm:pt-28 sm:pb-14 print:bg-white print:pt-0 print:pb-3">
                <HeroAmbience edge="bottom" />
                <Container className="relative z-10">
                    <nav aria-label="Breadcrumb" className="mb-6 print:hidden">
                        <ol className="flex items-center gap-2 text-sm text-text-muted [font-family:var(--font-body)]">
                            <li>
                                <Link href="/" className="transition-colors hover:text-primary">
                                    Home
                                </Link>
                            </li>
                            <li aria-hidden="true">/</li>
                            <li className="font-medium text-text-primary">Trust Center</li>
                        </ol>
                    </nav>

                    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-14">
                        <div>
                            <div className="flex flex-wrap items-center gap-3">
                                <SectionMark numbered={false}>Design Your Invention</SectionMark>
                                <span className="rounded-full border border-compliance/40 bg-compliance/[0.06] px-2.5 py-1 text-[11px] uppercase leading-none tracking-wider text-compliance-ink [font-family:var(--font-mono)]">
                                    Private beta
                                </span>
                            </div>
                            <h1 className="mt-4 text-5xl font-bold leading-[1.05] tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-6xl lg:text-7xl">
                                Trust <span className="text-primary">Center</span>
                            </h1>
                            <p className="mt-5 max-w-xl text-base leading-relaxed text-text-secondary [font-family:var(--font-body)] sm:text-lg">
                                See how Design Your Invention, IP management software for patent teams,
                                protects unpublished inventions, handles AI requests and records changes
                                to your patent portfolio.
                            </p>
                            <div className="mt-7 flex flex-wrap gap-3 print:hidden">
                                <a
                                    href="#resources"
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-white shadow-lg shadow-primary/25 transition-all duration-200 hover:bg-primary-dark hover:shadow-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 [font-family:var(--font-body)]"
                                >
                                    <FileText className="h-4 w-4" aria-hidden="true" />
                                    Review documents
                                </a>
                                <a
                                    href={mailto(SECURITY_EMAIL, 'DYI security question')}
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-primary/30 bg-white px-6 py-3 text-base font-semibold text-primary transition-all duration-200 hover:border-primary hover:bg-primary/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 [font-family:var(--font-body)]"
                                >
                                    <Mail className="h-4 w-4" aria-hidden="true" />
                                    Ask about security
                                </a>
                            </div>
                            <p className="mt-5 text-xs tracking-wide text-text-secondary [font-family:var(--font-mono)]">
                                Last updated <time dateTime={TRUST_UPDATED.iso}>{TRUST_UPDATED.label}</time>
                            </p>
                        </div>

                        <aside
                            aria-labelledby="trust-glance"
                            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-light to-navy p-6 text-text-on-dark shadow-xl shadow-navy/20 sm:p-7 print:hidden"
                        >
                            {/* Stacked planes under the logo mark: layered safeguards. Decoration only. */}
                            <svg
                                aria-hidden="true"
                                viewBox="56 0 120 96"
                                fill="none"
                                className="pointer-events-none absolute top-3 right-4 h-20 w-24 sm:h-24 sm:w-28"
                            >
                                <g stroke="#94a2ff" strokeWidth=".8">
                                    <path d="M62 30v36m108-36v36M116 3v36m0 18v36" strokeDasharray="2 3" />
                                    {[36, 18, 0].map((y) => (
                                        <g key={y} transform={`translate(0 ${y})`}>
                                            <path d="m62 30 54-27 54 27-54 27Z" fill="#6974fd" fillOpacity=".18" />
                                            <path d="m87 30 29-15 29 15-29 15Z" opacity=".6" />
                                        </g>
                                    ))}
                                </g>
                                {/* The logo mark laid flat at the planes' angle and given a
                                    thickness: six facets and the white core on top, two
                                    shaded walls facing the viewer, a soft shadow beneath. */}
                                <g stroke="none">
                                    <polygon points="139.8,20.6 147.7,35.6 124,47.5 94,43.5 86,28.5 109.7,16.6" fill="#050a18" opacity=".35" />
                                    <polygon points="147.7,22.6 124,34.5 124,40.5 147.7,28.6" fill="#1e1b4b" />
                                    <polygon points="124,34.5 94,30.5 94,36.5 124,40.5" fill="#27246b" />
                                    <polygon points="94,30.5 86,15.5 86,21.5 94,36.5" fill="#312e81" />
                                    <polygon points="139.8,7.6 147.7,22.6 116,19.5" fill="#a5b4fc" />
                                    <polygon points="147.7,22.6 124,34.5 116,19.5" fill="#818cf8" />
                                    <polygon points="124,34.5 94,30.5 116,19.5" fill="#6366f1" />
                                    <polygon points="94,30.5 86,15.5 116,19.5" fill="#4f46e5" />
                                    <polygon points="86,15.5 109.7,3.6 116,19.5" fill="#3730a3" />
                                    <polygon points="109.7,3.6 139.8,7.6 116,19.5" fill="#4338ca" />
                                    <polygon points="139.8,7.6 147.7,22.6 124,34.5 94,30.5 86,15.5 109.7,3.6" fill="none" stroke="#c7d2fe" strokeWidth=".5" opacity=".55" />
                                    <polygon points="122.7,16.2 125.1,20.6 118.3,24.1 109.3,22.8 106.9,18.4 113.7,14.9" fill="#fff" opacity=".95" />
                                    <circle cx="116" cy="19.5" r="1.1" fill="#6366f1" />
                                </g>
                            </svg>

                            <h2 id="trust-glance" className="text-2xl font-bold tracking-tight text-white [font-family:var(--font-display)]">
                                At a glance
                            </h2>
                            <p className="mt-1 text-sm text-text-on-dark/70 [font-family:var(--font-body)]">
                                Patent workspace safeguards
                            </p>
                            <ul className="mt-5 border-t border-white/15">
                                {TRUST_SNAPSHOT.map((item) => {
                                    const Icon = ICONS[item.icon];
                                    return (
                                        <li key={item.href} className="border-b border-white/15">
                                            <a
                                                href={item.href}
                                                className="group flex min-h-11 items-center gap-3.5 py-3 transition-colors hover:text-white"
                                            >
                                                <Icon className="h-4 w-4 shrink-0 text-primary-light" strokeWidth={1.7} aria-hidden="true" />
                                                <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                                    <span className="text-sm text-text-on-dark/80 [font-family:var(--font-body)]">{item.label}</span>
                                                    <strong className="text-sm font-bold text-white [font-family:var(--font-body)] sm:text-right">
                                                        {item.value}
                                                    </strong>
                                                </span>
                                                <ArrowRight
                                                    className="h-4 w-4 shrink-0 text-text-on-dark/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transition-none"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>
                            <a
                                href="#assurance"
                                className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs tracking-wide text-white underline decoration-white/30 underline-offset-4 hover:decoration-white [font-family:var(--font-mono)]"
                            >
                                See review status
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                            <p className="mt-1 text-sm leading-relaxed text-text-on-dark/80 [font-family:var(--font-body)]">
                                No independent security audit has been completed. No SOC&nbsp;2 report has been
                                issued.
                            </p>
                        </aside>
                    </div>
                </Container>
            </section>

            {/* 2. The reference itself: a sticky index and five sections. No
                rule or colour change under the hero: a short band at the top
                carries the hero's tint and completes its corner half-circles
                (edge="top" pairs with the hero's edge="bottom"), then fades to
                white. The band clips itself, so nothing here needs
                overflow-hidden, which would stop the index from sticking. */}
            <div className="relative">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-120 overflow-hidden bg-gradient-to-b from-page-bg-alt to-page-bg print:hidden"
                >
                    <HeroAmbience edge="top" />
                </div>
                <Container className="relative z-10 pt-6 pb-12 lg:pt-8 lg:pb-16 print:py-0">
                    <div className="lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-14 print:block">
                        <TrustNav sections={TRUST_SECTIONS} />

                        <article className="min-w-0">
                            <section id="controls" className="scroll-mt-28">
                                <SectionHeading index={1}>Security controls</SectionHeading>
                                <Lead>
                                    Explore access, encryption and audit controls. The{' '}
                                    <span className="rounded-[4px] border border-compliance/40 bg-compliance/[0.06] px-1.5 py-0.5 align-middle text-[10px] uppercase leading-none tracking-wider text-compliance-ink [font-family:var(--font-mono)]">
                                        Compliance Pro
                                    </span>{' '}
                                    label identifies features exclusive to that plan.
                                </Lead>
                                <div className="mt-6">
                                    <TrustControls groups={TRUST_CONTROL_GROUPS} topics={TRUST_SECTIONS.slice(1)} />
                                </div>
                            </section>

                            <section id="ai" className="mt-14 scroll-mt-28 border-t border-card-border pt-12 print:mt-8 print:pt-6">
                                <SectionHeading index={2}>AI governance</SectionHeading>
                                <Lead>
                                    A drafting request sends selected patent material to an external AI provider.
                                    Your team retains responsibility for review and filing.
                                </Lead>
                                {/* The path a drafting request takes, as three numbered
                                    cells of one ruled card. Sequence is carried by the
                                    numbers; the amber cell is the one step outside DYI. */}
                                <ol className="mt-6 grid overflow-hidden rounded-xl border border-card-border bg-white sm:grid-cols-3 print:break-inside-avoid">
                                    {TRUST_AI_STEPS.map((step, i) => {
                                        const Icon = ICONS[step.icon];
                                        const external = step.boundary === 'external';
                                        return (
                                            <li
                                                key={step.title}
                                                className={`relative border-card-border p-5 pt-6 ${i > 0 ? 'border-t sm:border-t-0 sm:border-l' : ''} ${external ? 'bg-compliance/[0.04]' : ''}`}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={`absolute inset-x-0 top-0 h-0.5 ${external ? 'bg-compliance' : 'bg-primary'}`}
                                                />
                                                <div className="flex items-center justify-between gap-3">
                                                    <p className="text-[11px] uppercase tracking-wider text-text-secondary [font-family:var(--font-mono)]">
                                                        <span className={`font-medium ${external ? 'text-compliance-ink' : 'text-primary'}`}>
                                                            {String(i + 1).padStart(2, '0')}
                                                        </span>
                                                        <span aria-hidden="true" className="mx-2 text-card-border">
                                                            /
                                                        </span>
                                                        {step.where}
                                                    </p>
                                                    <Icon
                                                        className={`h-4 w-4 shrink-0 ${external ? 'text-compliance-ink' : 'text-primary'}`}
                                                        strokeWidth={1.7}
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                                <h3 className="mt-4 text-lg font-bold tracking-tight text-text-primary [font-family:var(--font-display)]">
                                                    {step.title}
                                                </h3>
                                                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                                    {step.detail}
                                                </p>
                                            </li>
                                        );
                                    })}
                                </ol>
                                <p className="mt-3 text-xs tracking-wide text-text-secondary [font-family:var(--font-mono)]">
                                    Step 02 is the only step that sends draft material to the AI provider.
                                </p>
                                <div className="mt-4">
                                    {TRUST_AI_FACTS.map((fact) => (
                                        <Fact key={fact.question} fact={fact} />
                                    ))}
                                </div>
                            </section>

                            <section id="subprocessors" className="mt-10 scroll-mt-28 border-t border-card-border pt-12 print:mt-8 print:pt-6">
                                <SectionHeading index={3}>Subprocessors</SectionHeading>
                                <Lead>
                                    These services may process workspace data. The providers involved depend on
                                    your configuration and the features you enable.
                                </Lead>
                                <div className="mt-6 overflow-hidden rounded-xl border border-card-border bg-white">
                                    <table className="block w-full text-sm [font-family:var(--font-body)] md:table print:table">
                                        <caption className="sr-only">Service providers, the data each processes and where</caption>
                                        <thead className="hidden bg-page-bg-alt md:table-header-group print:table-header-group">
                                            <tr>
                                                <th scope="col" className={TABLE_HEAD}>Provider and use</th>
                                                <th scope="col" className={TABLE_HEAD}>Data processed</th>
                                                <th scope="col" className={TABLE_HEAD}>Processing location</th>
                                            </tr>
                                        </thead>
                                        <tbody className="block md:table-row-group print:table-row-group">
                                            {TRUST_SUBPROCESSORS.map((row) => (
                                                <tr key={row.name} className={`${ROW} print:table-row`}>
                                                    <th scope="row" className={`${CELL} text-left font-normal md:w-[30%] print:table-cell`}>
                                                        <span className="block font-bold text-text-primary">{row.name}</span>
                                                        <span className="block text-text-secondary">{row.use}</span>
                                                    </th>
                                                    <td className={`${CELL} text-text-secondary print:table-cell`}>
                                                        <span className={CELL_LABEL}>Data processed</span>
                                                        {row.data}
                                                    </td>
                                                    <td className={`${CELL} text-text-secondary md:w-[24%] print:table-cell`}>
                                                        <span className={CELL_LABEL}>Processing location</span>
                                                        {row.location}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <p className="mt-4 text-sm leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                    * Locations reflect the documented architecture.{' '}
                                    <a href={mailto(SECURITY_EMAIL, 'DYI processing locations')} className={TEXT_LINK}>
                                        Confirm the providers and regions for your workspace
                                    </a>{' '}
                                    before sharing confidential material.
                                </p>

                                <h3 className="mt-8 text-xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)]">
                                    Public data services
                                </h3>
                                <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                    These services receive identifiers of published records, never your documents
                                    or draft text. A lookup can still show which record or compound you are
                                    working on. Some are off unless enabled for your workspace.
                                </p>
                                <div className="mt-4 overflow-hidden rounded-xl border border-card-border bg-white print:break-inside-avoid">
                                    <table className="block w-full text-sm [font-family:var(--font-body)] md:table print:table">
                                        <caption className="sr-only">Public data services and what each is sent</caption>
                                        <thead className="hidden bg-page-bg-alt md:table-header-group print:table-header-group">
                                            <tr>
                                                <th scope="col" className={TABLE_HEAD}>Service and use</th>
                                                <th scope="col" className={TABLE_HEAD}>What is sent</th>
                                            </tr>
                                        </thead>
                                        <tbody className="block md:table-row-group print:table-row-group">
                                            {TRUST_PUBLIC_SERVICES.map((row) => (
                                                <tr key={row.name} className={`${ROW} print:table-row`}>
                                                    <th scope="row" className={`${CELL} text-left font-normal md:w-[46%] print:table-cell`}>
                                                        <span className="block font-bold text-text-primary">{row.name}</span>
                                                        <span className="block text-text-secondary">{row.use}</span>
                                                    </th>
                                                    <td className={`${CELL} text-text-secondary print:table-cell`}>
                                                        <span className={CELL_LABEL}>What is sent</span>
                                                        {row.sent}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>

                            <section id="assurance" className="mt-14 scroll-mt-28 border-t border-card-border pt-12 print:mt-8 print:pt-6">
                                <SectionHeading index={4}>Compliance and assurance</SectionHeading>
                                <Lead>
                                    DYI is in private beta. The testing below is internal. External evaluations are
                                    planned.
                                </Lead>
                                <p className="mt-6 rounded-r-lg border-l-[3px] border-compliance bg-compliance/[0.05] px-5 py-4 text-[0.9375rem] leading-relaxed text-text-secondary [font-family:var(--font-body)] print:break-inside-avoid">
                                    <strong className="text-text-primary">21 CFR Part 11.</strong> The Compliance Pro
                                    controls support Part 11-aligned workflows. Your organization determines which
                                    records are in scope and validates its configuration, procedures and intended use.
                                    DYI does not claim regulatory certification.{' '}
                                    <Link href="/pricing/#compliance-controls" className={TEXT_LINK}>
                                        See the six Part 11-aligned controls
                                    </Link>
                                    .
                                </p>
                                <div className="mt-4">
                                    <Fact fact={TRUST_CERTIFICATION_FACT} />
                                    <div id="testing" className="scroll-mt-28 border-t border-card-border py-5 print:break-inside-avoid">
                                        <h3 className="text-xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)]">
                                            Product assurance
                                        </h3>
                                        <div className="mt-4 overflow-hidden rounded-xl border border-card-border bg-white">
                                            <table className="block w-full text-sm [font-family:var(--font-body)] md:table print:table">
                                                <caption className="sr-only">Product evaluation status</caption>
                                                <thead className="hidden bg-page-bg-alt md:table-header-group print:table-header-group">
                                                    <tr>
                                                        <th scope="col" className={TABLE_HEAD}>Evaluation</th>
                                                        <th scope="col" className={TABLE_HEAD}>Who</th>
                                                        <th scope="col" className={TABLE_HEAD}>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="block md:table-row-group print:table-row-group">
                                                    {TRUST_EVALUATIONS.map((row) => (
                                                        <tr key={row.name} className={`${ROW} print:table-row`}>
                                                            <th scope="row" className={`${CELL} text-left font-bold text-text-primary print:table-cell`}>
                                                                {row.name}
                                                            </th>
                                                            <td className={`${CELL} text-text-secondary print:table-cell`}>
                                                                <span className={CELL_LABEL}>Who</span>
                                                                {row.who}
                                                            </td>
                                                            <td className={`${CELL} print:table-cell`}>
                                                                <span className={CELL_LABEL}>Status</span>
                                                                <span
                                                                    className={`inline-flex items-center gap-2 text-text-primary before:h-2 before:w-2 before:rounded-full ${row.status === 'In progress' ? 'before:bg-compliance' : 'before:border before:border-text-muted'}`}
                                                                >
                                                                    {row.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                        <p className="mt-3 text-sm leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                            Performance benchmarks have not been published. The planned attorney
                                            evaluation of AI outputs is separate from the approval of individual drafts.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section id="resources" className="mt-10 scroll-mt-28 border-t border-card-border pt-12 print:mt-8 print:pt-6">
                                <SectionHeading index={5}>Documents and contact</SectionHeading>
                                <div className="mt-6 overflow-hidden rounded-xl border border-card-border bg-white">
                                    <table className="block w-full text-sm [font-family:var(--font-body)] md:table print:table">
                                        <caption className="sr-only">Security documents and how to get them</caption>
                                        <thead className="hidden bg-page-bg-alt md:table-header-group print:table-header-group">
                                            <tr>
                                                <th scope="col" className={TABLE_HEAD}>Document</th>
                                                <th scope="col" className={TABLE_HEAD}>Availability</th>
                                                <th scope="col" className={`${TABLE_HEAD} print:hidden`}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="block md:table-row-group print:table-row-group">
                                            {TRUST_DOCUMENTS.map((doc) => (
                                                <tr key={doc.name} className={`${ROW} print:table-row`}>
                                                    <th scope="row" className={`${CELL} text-left font-bold text-text-primary print:table-cell`}>
                                                        {doc.name}
                                                    </th>
                                                    <td className={`${CELL} text-text-secondary print:table-cell`}>
                                                        <span className={CELL_LABEL}>Availability</span>
                                                        {doc.availability}
                                                    </td>
                                                    <td className={`${CELL} md:w-[22%] print:hidden`}>
                                                        {doc.action.kind === 'print' ? (
                                                            <PrintButton className={`inline-flex min-h-11 items-center gap-2 md:min-h-0 ${TEXT_LINK}`}>
                                                                {doc.action.label}
                                                                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                                                            </PrintButton>
                                                        ) : doc.action.kind === 'email' ? (
                                                            <a
                                                                href={mailto(SECURITY_EMAIL, doc.action.subject)}
                                                                aria-label={`Email us about ${doc.name}`}
                                                                className={`inline-flex min-h-11 items-center gap-2 md:min-h-0 ${TEXT_LINK}`}
                                                            >
                                                                {doc.action.label}
                                                                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                                            </a>
                                                        ) : (
                                                            <Link
                                                                href={doc.action.href}
                                                                aria-label={`View ${doc.name}`}
                                                                className={`inline-flex min-h-11 items-center gap-2 md:min-h-0 ${TEXT_LINK}`}
                                                            >
                                                                {doc.action.label}
                                                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                                            </Link>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="mt-8 print:break-inside-avoid">
                                    <h3 className="text-xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)]">
                                        Updates
                                    </h3>
                                    <dl className="mt-3 text-[0.9375rem] [font-family:var(--font-body)]">
                                        {TRUST_UPDATES.map((update) => (
                                            <div key={update.iso} className="flex flex-col gap-1 border-t border-card-border py-3 sm:flex-row sm:gap-6">
                                                <dt className="shrink-0 text-xs tracking-wide text-text-secondary [font-family:var(--font-mono)] sm:w-28 sm:pt-1">
                                                    <time dateTime={update.iso}>{update.label}</time>
                                                </dt>
                                                <dd className="text-text-secondary">{update.text}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>

                                {/* Contact: no card. A heading and note on the left, the
                                    two addresses as ruled rows on the right, in the same
                                    ruled style as the Updates log above. */}
                                <div
                                    id="contact"
                                    className="mt-8 grid scroll-mt-28 gap-x-12 gap-y-5 border-t border-card-border pt-6 md:grid-cols-2 print:break-inside-avoid"
                                >
                                    <div>
                                        <h3 className="text-xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)]">
                                            Have a security questionnaire?
                                        </h3>
                                        <p className="mt-2 text-[0.9375rem] leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                            Send your requirements and name the workflows you want to assess. Please
                                            omit client names, invention details and confidential attachments.
                                        </p>
                                    </div>
                                    <dl className="border-t border-card-border [font-family:var(--font-body)] md:border-t-0">
                                        {[
                                            { label: 'Security questions', address: SECURITY_EMAIL, subject: 'DYI security review' },
                                            { label: 'Privacy and deletion requests', address: PRIVACY_EMAIL, subject: undefined },
                                        ].map((contact) => (
                                            <div key={contact.address} className="border-b border-card-border py-3 first:pt-0 max-md:first:pt-3">
                                                <dt className="text-xs tracking-wide text-text-secondary [font-family:var(--font-mono)]">
                                                    {contact.label}
                                                </dt>
                                                <dd>
                                                    <a
                                                        href={mailto(contact.address, contact.subject)}
                                                        className={`inline-flex min-h-11 items-center gap-2 break-all text-[0.9375rem] ${TEXT_LINK}`}
                                                    >
                                                        <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                                                        {contact.address}
                                                    </a>
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </section>
                        </article>
                    </div>
                </Container>
            </div>

            <TrustJsonLd />
        </main>
    );
}
