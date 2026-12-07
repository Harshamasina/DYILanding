import type { ReactNode } from 'react';
import { ArrowUpRight, BookOpen, ChevronDown, ClipboardPaste, ExternalLink, FileText, FlaskConical, Plus, Search } from 'lucide-react';

/* Static product views for the /patent-search/ page, in the manner of the
   office action visuals: real screen vocabulary, fictional records.
   Publication numbers follow real formats but the titles, applicants,
   inventors, papers and trials are invented for illustration. Facts about
   the search itself follow the in-app prior-art search as released. */

const MONO = '[font-family:var(--font-mono)]';

function ExampleLabel({ note, children }: { note: string; children: ReactNode }) {
    return (
        <figcaption className="mt-5 flex flex-col items-center gap-1 text-center">
            <span className="text-sm font-semibold text-text-primary [font-family:var(--font-display)]">{children}</span>
            <span className="text-[13px] leading-relaxed text-slate-600 italic sm:text-xs [font-family:var(--font-body)]">{note}</span>
        </figcaption>
    );
}

/* A highlighted search term inside quoted text. */
function Hit({ children }: { children: ReactNode }) {
    return <mark className="rounded-[3px] bg-primary/[0.12] px-0.5 text-text-primary">{children}</mark>;
}

function Badge({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'primary' | 'green' | 'amber' }) {
    const tones = {
        default: 'border-card-border bg-page-bg-alt text-text-secondary',
        primary: 'border-primary/20 bg-primary/[0.06] text-primary',
        green: 'border-success/25 bg-success/[0.07] text-success',
        amber: 'border-compliance/25 bg-compliance/[0.07] text-compliance-ink',
    };
    return <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>;
}

function Switch({ on }: { on: boolean }) {
    return (
        <span aria-hidden="true" className={`relative inline-flex h-4 w-7 shrink-0 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-slate-300'}`}>
            <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm ${on ? 'left-3.5' : 'left-0.5'}`} />
        </span>
    );
}

/* ── Search modes ── */

const MODES = [
    { name: 'Title + Abstract', text: 'The default. Fast and precise for a first pass.', example: 'aspirin caffeine tablet', active: true },
    { name: 'Title + Abstract + Claims', text: 'Adds the claim language, where the wording matters.', example: 'film-coated analgesic tablet' },
    { name: 'Claims', text: 'Claim text alone, where the source provides it.', example: 'weight ratio 3:1 to 5:1' },
    { name: 'Inventor', text: 'Every filing by a named inventor.', example: 'Okafor, Daniel' },
    { name: 'Applicant', text: 'A company or institution, as filed.', example: 'Northstar Pharma' },
    { name: 'Number', text: 'Any publication number; spaces, slashes and kind codes are cleaned up.', example: 'US 2022/0024387 A1' },
    { name: 'Compound', text: 'Patents that disclose a named compound.', example: 'acetylsalicylic acid' },
];

const OPTIONS: [string, boolean][] = [
    ['One result per family', false],
    ['Expand synonyms', true],
    ['Search full text (US)', false],
];

/* className lets the page stretch the figure to its column, so the card
   ends level with the text beside it and the rows share the extra height. */
export function SearchModeMenu({ className = '' }: { className?: string }) {
    return (
        <figure className={`flex min-w-0 flex-col ${className}`}>
            <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-card-border bg-white shadow-xl shadow-primary/[0.05]">
                <div className="border-b border-card-border bg-linear-to-r from-primary/[0.08] via-white to-white p-4">
                    <div className="flex items-center gap-2">
                        <span className="hidden shrink-0 items-center gap-1.5 rounded-lg border border-card-border bg-white px-3 py-2 text-xs font-semibold text-text-primary sm:inline-flex">
                            Title + Abstract
                            <ChevronDown className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                        </span>
                        <span className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-primary/30 bg-white px-3 py-2 shadow-sm">
                            <Search className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                            <span className="truncate text-sm font-semibold text-text-primary">aspirin caffeine tablet</span>
                        </span>
                        <span className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white">Search</span>
                    </div>
                </div>
                <ul className="flex flex-1 flex-col divide-y divide-card-border">
                    {MODES.map(mode => (
                        <li
                            key={mode.name}
                            className={`group grid flex-1 content-center gap-1 px-4 py-3 transition-colors duration-200 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:px-5 ${mode.active ? 'bg-primary/[0.04]' : 'hover:bg-primary/[0.025]'}`}
                        >
                            <div className="min-w-0">
                                <p className="flex items-center gap-2 text-sm font-semibold text-text-primary transition-colors duration-200 group-hover:text-primary">
                                    {mode.name}
                                    {mode.active && <Badge tone="primary">Default</Badge>}
                                </p>
                                <p className="mt-0.5 text-[13px] leading-relaxed text-text-secondary">{mode.text}</p>
                            </div>
                            <span className={`justify-self-start rounded-md border border-card-border bg-page-bg-alt px-2 py-1 text-[11px] text-text-secondary transition-colors duration-200 group-hover:border-primary/30 group-hover:bg-white group-hover:text-primary sm:justify-self-end ${MONO}`}>{mode.example}</span>
                        </li>
                    ))}
                </ul>
                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-card-border bg-page-bg-alt/60 px-4 py-3 sm:px-5">
                    {OPTIONS.map(([label, on]) => (
                        <span key={label} className="inline-flex items-center gap-2 text-[13px] text-text-primary">
                            <Switch on={on} />
                            {label}
                        </span>
                    ))}
                </div>
            </div>
            <ExampleLabel note="Example queries are illustrative · The mode is chosen beside the search bar">Seven search modes, one search bar</ExampleLabel>
        </figure>
    );
}

/* ── Concept builder ── */

const CONCEPTS = [
    { label: 'Concept 1', terms: ['"acetylsalicylic acid"', 'aspirin', 'ASA'] },
    { label: 'Concept 2', terms: ['caffeine'] },
    { label: 'Concept 3', terms: ['acetaminophen', 'paracetamol'] },
];

function Operator({ children }: { children: ReactNode }) {
    return <span className={`text-[11px] font-bold text-primary ${MONO}`}>{children}</span>;
}

export function ConceptBuilderVisual({ className = '' }: { className?: string }) {
    return (
        <figure className={`flex min-w-0 flex-col ${className}`}>
            <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-primary/15 bg-white shadow-lg shadow-primary/[0.05]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border px-5 py-4">
                    <span className="inline-flex rounded-lg border border-card-border bg-page-bg-alt p-0.5 text-xs font-semibold">
                        <span className="rounded-md px-3 py-1 text-text-secondary">Text</span>
                        <span className="rounded-md bg-white px-3 py-1 text-primary shadow-sm">Builder</span>
                    </span>
                    <span className="text-xs text-text-secondary">3 of 8 concepts used</span>
                </div>
                <div className="space-y-1 px-5 pt-4">
                    {CONCEPTS.map((concept, i) => (
                        <div key={concept.label}>
                            {i > 0 && (
                                <div className="flex items-center gap-2 py-1 pl-4">
                                    <span aria-hidden="true" className="h-3 w-px bg-primary/30" />
                                    <span className={`rounded bg-primary/[0.08] px-1.5 py-0.5 text-[10px] font-bold text-primary ${MONO}`}>AND</span>
                                </div>
                            )}
                            <div className="grid gap-2 rounded-xl border border-card-border px-3.5 py-2.5 transition-colors duration-200 hover:border-primary/30 hover:bg-primary/[0.02] sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-center">
                                <span className="text-xs font-semibold text-text-secondary">{concept.label}</span>
                                <span className="flex flex-wrap items-center gap-1.5">
                                    {concept.terms.map((term, t) => (
                                        <span key={term} className="inline-flex items-center gap-1.5">
                                            {t > 0 && <Operator>OR</Operator>}
                                            <span className="rounded-md border border-primary/20 bg-primary/[0.05] px-2 py-0.5 text-[13px] text-text-primary transition-colors duration-200 hover:border-primary/40 hover:bg-primary/[0.1]">{term}</span>
                                        </span>
                                    ))}
                                </span>
                            </div>
                        </div>
                    ))}
                    <p className="flex items-center gap-1.5 pt-2 text-xs font-semibold text-primary">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add a concept
                    </p>
                </div>
                <div className="grid gap-2 px-5 pt-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2 rounded-xl border border-dashed border-card-border px-3.5 py-2.5">
                        <span className="text-xs font-semibold text-text-secondary">Exclude</span>
                        <Operator>NOT</Operator>
                        <span className="rounded-md border border-danger/20 bg-danger/[0.05] px-2 py-0.5 text-[13px] text-text-primary">veterinary</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-dashed border-card-border px-3.5 py-2.5">
                        <span className="text-xs font-semibold text-text-secondary">Near</span>
                        <span className="text-[13px] text-text-muted">Word within 5 words of word</span>
                    </div>
                </div>
                <div className="px-5 pt-4 pb-5">
                    <p className="text-[11px] font-semibold tracking-wide text-text-muted uppercase">Query sent</p>
                    <p className={`mt-1.5 rounded-lg border border-card-border bg-page-bg-alt px-3 py-2.5 text-xs leading-relaxed break-words text-text-primary ${MONO}`}>
                        (&quot;acetylsalicylic acid&quot; <Operator>OR</Operator> aspirin <Operator>OR</Operator> ASA) (caffeine) (acetaminophen <Operator>OR</Operator> paracetamol) <Operator>NOT</Operator> veterinary
                    </p>
                </div>
                <div className="mt-auto border-t border-card-border bg-primary/[0.025] px-5 py-4">
                    <p className="flex items-center gap-2 text-xs font-semibold text-text-primary">
                        <ClipboardPaste className="h-4 w-4 text-primary" aria-hidden="true" /> Or paste a claim in Text mode
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">
                        <span className="text-text-muted line-through decoration-text-muted/60">1. A</span> pharmaceutical tablet <span className="text-text-muted line-through decoration-text-muted/60">comprising</span> acetylsalicylic acid, acetaminophen <span className="text-text-muted line-through decoration-text-muted/60">and</span> caffeine, <span className="text-text-muted line-through decoration-text-muted/60">wherein the</span> weight ratio ...
                    </p>
                    <p className={`mt-2 text-xs text-primary ${MONO}`}>Searched: pharmaceutical tablet acetylsalicylic acid acetaminophen caffeine weight ratio</p>
                </div>
            </div>
            <ExampleLabel note="Illustrative concepts · Rows join with AND, terms within a row with OR">Build the search as concepts</ExampleLabel>
        </figure>
    );
}

/* ── Full-text description search ── */

const TERM_COUNTS: [string, number][] = [
    ['aspirin OR acetylsalicylic acid', 64],
    ['caffeine', 41],
    ['acetaminophen OR paracetamol', 57],
];

export function DescriptionSearchVisual() {
    return (
        <figure className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-card-border bg-white shadow-xl shadow-primary/[0.05]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-card-border bg-page-bg-alt px-5 py-3.5">
                    <p className="text-sm font-semibold text-text-primary">Full-text results <span className="font-normal text-text-secondary">· US descriptions</span></p>
                    <span className="inline-flex items-center gap-2 text-xs text-text-secondary">
                        <Switch on /> Search full text (US)
                    </span>
                </div>
                <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                    {/* The result as it appears in the list. */}
                    <div className="border-b border-card-border p-5 lg:border-r lg:border-b-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-sm font-semibold text-primary ${MONO}`}>US20220024387A1</span>
                            <Badge>US</Badge>
                            <Badge tone="amber">Application</Badge>
                        </div>
                        <p className="mt-2 text-[15px] font-semibold leading-snug text-text-primary">Stabilized aspirin, acetaminophen and caffeine combination tablet</p>
                        <p className="mt-1 text-xs text-text-secondary">Northstar Pharma Inc · Published 2022-01-27</p>
                        <blockquote className="mt-4 rounded-r-lg border-l-2 border-primary/40 bg-page-bg-alt px-3.5 py-3">
                            <p className="text-[11px] font-semibold text-text-muted">Matched in the description</p>
                            <p className="mt-1 text-[13px] leading-relaxed text-text-primary">
                                ...each tablet contains 250 mg of <Hit>acetylsalicylic acid</Hit>, 250 mg of <Hit>acetaminophen</Hit> and 65 mg of <Hit>caffeine</Hit>, compressed with a low-moisture excipient blend...
                            </p>
                        </blockquote>
                        <dl className="mt-4 space-y-2">
                            {TERM_COUNTS.map(([term, count]) => (
                                <div key={term} className="grid grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-3">
                                    <dt className={`truncate text-[11px] text-text-secondary ${MONO}`}>{term}</dt>
                                    <dd className={`text-right text-xs font-semibold text-text-primary ${MONO}`}>{count}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-primary/25 px-2.5 py-1 text-xs font-semibold text-primary transition-colors duration-200 hover:bg-primary hover:text-white">
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Read
                        </p>
                    </div>
                    {/* The same record, opened on its Description tab at the passage. */}
                    <div className="p-5">
                        <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-card-border text-xs font-semibold text-text-muted">
                            {['Overview', 'Claims', 'Description', 'Citations'].map(tab => (
                                <span key={tab} className={`pb-2 ${tab === 'Description' ? 'border-b-2 border-primary text-primary' : ''}`}>{tab}</span>
                            ))}
                        </div>
                        <p className="mt-3 text-[11px] text-text-muted">Tables, chemical structures and drawings are not shown here. <span className="inline-flex items-center gap-0.5 font-semibold text-primary">View original <ExternalLink className="h-3 w-3" aria-hidden="true" /></span></p>
                        <p className="mt-3 text-[10px] font-semibold tracking-wide text-text-muted uppercase">Detailed description</p>
                        <div className="mt-2 space-y-2.5 text-[13px] leading-relaxed text-text-secondary">
                            <p><span className={`mr-1.5 text-text-muted ${MONO}`}>[0017]</span>The term &quot;about&quot; means within 10% of the stated value. Percentages are by weight of the tablet unless stated otherwise.</p>
                            <div className="rounded-lg border border-primary/25 bg-primary/[0.04] p-3 text-text-primary transition-shadow duration-300 hover:shadow-md hover:shadow-primary/[0.08]">
                                <p><span className={`mr-1.5 text-primary ${MONO}`}>[0018]</span>In one embodiment, each tablet contains 250 mg of <Hit>acetylsalicylic acid</Hit>, 250 mg of <Hit>acetaminophen</Hit> and 65 mg of <Hit>caffeine</Hit>, so that free salicylic acid stays below 3% after twelve months.</p>
                                <span className="mt-2 inline-flex"><Badge tone="primary">Matched passage</Badge></span>
                            </div>
                            <p><span className={`mr-1.5 text-text-muted ${MONO}`}>[0019]</span>The excipient blend comprises microcrystalline cellulose, pregelatinised starch and a stearic acid lubricant.</p>
                        </div>
                    </div>
                </div>
            </div>
            <ExampleLabel note="Fictional record and passage · Terms counted across the whole description">From the matched passage to the description, in place</ExampleLabel>
        </figure>
    );
}

/* ── The patent record ── */

const RECORD_TABS = [
    { tab: 'Overview', text: 'Bibliographic data, priority to expiry timeline, abstract and family members.' },
    { tab: 'Claims', text: 'The claim tree, independent claims first, with each dependency shown.' },
    { tab: 'Description', text: 'Numbered paragraphs by section, opened at the passage that matched.' },
    { tab: 'Citations', text: 'Who cites the patent and what it cites, with examiner and applicant citations marked.' },
    { tab: 'Similar patents', text: 'Related publications to widen the search from a strong hit.' },
    { tab: 'Compounds', text: 'Disclosed compounds with 2D structures, identifiers and where each appears.' },
    { tab: 'Clinical Trials', text: 'Registered trials of the disclosed compounds, with phase and status.' },
];

export function RecordTabsVisual() {
    return (
        <figure className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-card-border bg-white shadow-xl shadow-primary/[0.05]">
                <div className="flex flex-col gap-4 border-b border-card-border px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-7">
                    <div className="flex min-w-0 gap-3.5">
                        <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-card-border bg-page-bg-alt text-text-secondary">
                            <FileText className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-base font-semibold leading-snug text-text-primary sm:text-lg">Stabilized aspirin, acetaminophen and caffeine combination tablet</p>
                            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                                <span className={MONO}>US20220024387A1</span>
                                <Badge tone="green">Active</Badge>
                                <span>Priority 2020-07-15 · Published 2022-01-27</span>
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                        <span className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-bold text-white shadow-sm">
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Save as Prior Art
                        </span>
                        <span className="inline-flex flex-wrap items-center gap-1 text-[11px] text-primary">
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" /> USPTO · Google Patents · WIPO · Espacenet
                        </span>
                    </div>
                </div>
                <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
                    {RECORD_TABS.map(({ tab, text }) => (
                        <li key={tab} className="group relative border-b border-card-border p-5 transition-colors duration-300 hover:bg-primary/[0.025] before:absolute before:inset-x-5 before:top-0 before:h-0.5 before:origin-left before:scale-x-0 before:rounded-full before:bg-primary before:transition-transform before:duration-300 hover:before:scale-x-100 sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4n)]:border-r-0 lg:[&:nth-child(n+5)]:border-b-0">
                            <p className="text-base leading-none tracking-[0.04em] text-navy-light transition-colors duration-300 [font-family:var(--font-body)] [font-variant-caps:all-small-caps] group-hover:text-primary">{tab}</p>
                            <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{text}</p>
                        </li>
                    ))}
                    <li className="flex flex-col justify-center border-card-border bg-primary/[0.03] p-5">
                        <p className="text-sm font-semibold text-text-primary">Save from any tab</p>
                        <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">The record goes to the patent family, with its relevance and an audit entry.</p>
                    </li>
                </ul>
            </div>
            <ExampleLabel note="Fictional record · Tab contents depend on what each source provides">Seven tabs, one record</ExampleLabel>
        </figure>
    );
}

/* ── Papers and trials ── */

/* A run of title text, and whether it is a search hit. */
type Segment = [string, boolean?];

const PAPERS = [
    { type: 'review', open: true, title: [['Caffeine', true], [' as an analgesic adjuvant: a systematic review of combination trials']] as Segment[], authors: 'L. Moreno, R. Patel, H. Sato et al.', venue: 'Journal of Headache Pharmacology · 2021', doi: '10.5555/jhp.2021.0311', cited: 486 },
    { type: 'article', open: false, title: [['Hydrolysis of acetylsalicylic acid in fixed-dose '], ['aspirin', true], [' and '], ['caffeine', true], [' tablets']] as Segment[], authors: 'G. Hall, T. Nguyen', venue: 'Pharmaceutical Stability Letters · 2018', doi: '10.5555/psl.2018.0517', cited: 142 },
];

const TRIALS = [
    { nct: 'NCT06418253', phase: 'Phase 2', status: 'Recruiting', statusTone: 'green' as const, title: 'Fixed-Dose Aspirin, Acetaminophen and Caffeine for Acute Migraine in Adults', sponsor: 'Northstar Pharma', condition: 'Migraine' },
    { nct: 'NCT03952141', phase: 'Phase 3', status: 'Completed', statusTone: 'default' as const, title: 'Caffeine as an Adjuvant to Acetaminophen in Tension-Type Headache', sponsor: 'Meridian Health Sciences', condition: 'Tension-Type Headache' },
];

function HitTitle({ parts }: { parts: Segment[] }) {
    return <>{parts.map(([text, hit], i) => (hit ? <Hit key={i}>{text}</Hit> : <span key={i}>{text}</span>))}</>;
}

function CorpusPanel({ icon, label, query, count, source, children }: { icon: ReactNode; label: string; query: string; count: string; source: string; children: ReactNode }) {
    return (
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-card-border bg-white shadow-lg shadow-primary/[0.04] transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-xl motion-reduce:hover:translate-y-0">
            <div className="border-b border-card-border bg-page-bg-alt px-5 py-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                    <span aria-hidden="true" className="text-primary">{icon}</span>
                    {label}
                </p>
                <p className="mt-3 flex items-center gap-2 rounded-lg border border-card-border bg-white px-3 py-2 text-[13px] text-text-primary">
                    <Search className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                    {query}
                </p>
                <p className="mt-2.5 text-xs text-text-secondary"><span className="font-semibold text-text-primary">{count}</span> · {source}</p>
            </div>
            <ul className="flex-1 divide-y divide-card-border">{children}</ul>
        </div>
    );
}

export function PapersTrialsVisual() {
    return (
        <figure className="min-w-0">
            <div className="grid gap-5 lg:grid-cols-2">
                <CorpusPanel icon={<BookOpen className="h-4 w-4" />} label="Papers" query="aspirin caffeine" count="3,918 papers" source="OpenAlex data">
                    {PAPERS.map(paper => (
                        <li key={paper.doi} className="group p-5 transition-colors duration-200 hover:bg-primary/[0.02]">
                            <div className="flex items-start justify-between gap-3">
                                <span className="flex flex-wrap gap-1.5">
                                    <Badge>{paper.type}</Badge>
                                    {paper.open && <Badge tone="green">Open access</Badge>}
                                </span>
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-card-border px-2 py-1 text-[11px] font-semibold text-text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                                    <Plus className="h-3 w-3" aria-hidden="true" /> Save to family
                                </span>
                            </div>
                            <p className="mt-2.5 text-sm font-semibold leading-snug text-primary decoration-primary/40 underline-offset-4 group-hover:underline"><HitTitle parts={paper.title} /></p>
                            <p className="mt-1 text-xs text-text-secondary">{paper.authors}</p>
                            <p className="mt-0.5 text-xs text-text-muted italic">{paper.venue}</p>
                            <p className={`mt-2 text-[11px] text-text-secondary ${MONO}`}>DOI {paper.doi} · Cited by {paper.cited}</p>
                        </li>
                    ))}
                </CorpusPanel>
                <CorpusPanel icon={<FlaskConical className="h-4 w-4" />} label="Trials" query="aspirin caffeine migraine" count="126 trials" source="ClinicalTrials.gov data">
                    {TRIALS.map(trial => (
                        <li key={trial.nct} className="group p-5 transition-colors duration-200 hover:bg-primary/[0.02]">
                            <p className="flex flex-wrap items-center gap-1.5">
                                <span className={`mr-1 text-xs font-semibold text-text-primary ${MONO}`}>{trial.nct}</span>
                                <Badge>{trial.phase}</Badge>
                                <Badge tone={trial.statusTone}>{trial.status}</Badge>
                            </p>
                            <p className="mt-2.5 text-sm font-semibold leading-snug text-primary decoration-primary/40 underline-offset-4 group-hover:underline">{trial.title}</p>
                            <p className="mt-1 text-xs text-text-secondary">{trial.sponsor}</p>
                            <p className="mt-0.5 text-xs text-text-secondary">Conditions: {trial.condition}</p>
                        </li>
                    ))}
                </CorpusPanel>
            </div>
            <ExampleLabel note="Fictional papers and trials · Trials search is available in drug-discovery workspaces">Papers and trials beside the patents</ExampleLabel>
        </figure>
    );
}
