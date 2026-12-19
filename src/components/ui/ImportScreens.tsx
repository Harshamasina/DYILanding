'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Check, CircleHelp, Download, Eye, FileSpreadsheet, Hash, PauseCircle, ShieldCheck } from 'lucide-react';
import { BrowserMockupChrome } from './BrowserMockupChrome';

/* The portfolio import in four screens the visitor clicks through, drawn in
   the same frame as the site's animated product scenes (browser bar, record
   strip, step strip, grey body with white panels). The steps play one after
   the next in a loop, and wait while the visitor points at them, tabs into
   them or chooses one. Every screen comes from the
   tenant app's own import screens, with made-up data whose counts add up:
   312 rows read, 297 ready (64 provisionals, 52 PCT filings, 181 national
   cases), 12 already in the docket, 3 to fix; 500 numbers pasted, 482 to
   import, 9 to link, 4 listed twice, 5 that cannot be imported. */

type StepId = 'map' | 'review' | 'result' | 'uspto';

interface Step {
    id: StepId;
    title: string;
    subtitle: string;
    details: readonly string[];
}

const STEPS: readonly Step[] = [
    {
        id: 'map',
        title: 'Upload and map',
        subtitle: 'Your columns, your format',
        details: [
            'Filings, office actions and annuity fees, from XLSX or CSV, up to 5,000 rows per file',
            'Your own column names matched to ours, and the mapping saved for next time',
            'Dates read the way your file writes them: 31/01/2026 can only be day first',
        ],
    },
    {
        id: 'review',
        title: 'Review',
        subtitle: 'See every row before anything is written',
        details: [
            'New families, provisionals, PCT filings and national cases counted first',
            'Records already in your docket are skipped, never copied',
            'Anything unclear, such as a date order or a status word we do not know, asked once',
        ],
    },
    {
        id: 'result',
        title: 'Confirm and track',
        subtitle: 'A full record of what happened',
        details: [
            'Deadline emails held for up to 14 days while you check the result',
            'Rows with a problem returned to you in a file to fix',
            'A reason for change on every case whose status moves, and an account of the import in the audit trail',
        ],
    },
    {
        id: 'uspto',
        title: 'Bulk USPTO import',
        subtitle: 'Or start from your USPTO numbers',
        details: [
            'Paste up to 500 US application or patent numbers',
            'See what each number will do before anything runs',
            'Each case built from its USPTO record, with office actions added from the record afterwards',
        ],
    },
];

/* ── Pieces drawn like the app's own controls ─────────────────────────── */

type Tone = 'indigo' | 'green' | 'grey' | 'amber';

function Tag({ tone = 'grey', children }: { tone?: Tone; children: ReactNode }) {
    const tones: Record<Tone, string> = {
        indigo: 'border-primary/25 bg-primary/[0.06] text-primary',
        green: 'border-emerald-600/20 bg-emerald-50 text-emerald-700',
        grey: 'border-card-border bg-slate-50 text-slate-600',
        amber: 'border-amber-500/30 bg-amber-50 text-amber-700',
    };
    return (
        <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-medium leading-none sm:text-[9px] ${tones[tone]}`}>
            {children}
        </span>
    );
}

function FakeButton({ primary = false, block = false, children }: { primary?: boolean; block?: boolean; children: ReactNode }) {
    return (
        <span
            className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-2 py-1.5 text-[10px] font-medium leading-none ${block ? 'w-full' : ''} ${
                primary ? 'bg-primary text-white shadow-sm shadow-primary/30' : 'border border-card-border bg-white text-text-primary'
            }`}
        >
            {children}
        </span>
    );
}

/* A white panel inside the grey body, headed like the scenes' stage cards. */
function Panel({ title, right, className = '', children }: { title: string; right?: ReactNode; className?: string; children: ReactNode }) {
    return (
        <div className={`flex min-h-0 flex-col overflow-hidden rounded-lg border border-card-border bg-white shadow-sm ${className}`}>
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-card-border px-2.5 py-2 sm:px-3">
                <p className="truncate text-[10px] font-bold text-text-primary sm:text-[11px]">{title}</p>
                {right}
            </div>
            {children}
        </div>
    );
}

function StepStrip({ labels, active }: { labels: readonly string[]; active: number }) {
    return (
        <div className="flex shrink-0 items-center gap-1.5 border-b border-card-border bg-white px-2.5 py-1.5 sm:gap-2 sm:px-3">
            {labels.map((label, i) => {
                const done = i < active;
                const current = i === active;
                return (
                    <div key={label} className="flex min-w-0 flex-1 items-center gap-1.5 last:flex-none sm:gap-2">
                        <span className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold sm:h-4 sm:w-4 sm:text-[8px] ${done ? 'bg-emerald-600 text-white' : current ? 'bg-primary text-white ring-2 ring-primary/20' : 'border border-slate-300 bg-white text-slate-400'}`}>
                            {done ? <Check className="h-2 w-2 sm:h-2.5 sm:w-2.5" strokeWidth={3} /> : i + 1}
                        </span>
                        <span className={`shrink-0 text-[10px] sm:text-[9px] ${current ? 'font-semibold text-primary' : done ? 'text-text-primary' : 'text-slate-400'}`}>{label}</span>
                        {i < labels.length - 1 && <span className={`h-px min-w-1 flex-1 ${done ? 'bg-emerald-500/60' : 'bg-slate-200'}`} />}
                    </div>
                );
            })}
        </div>
    );
}

function RecordStrip({ icon, name, meta, tag }: { icon: ReactNode; name: string; meta: string; tag: ReactNode }) {
    return (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-card-border bg-white px-2.5 py-2 sm:px-3">
            <div className="flex min-w-0 items-center gap-1.5">
                {icon}
                <span className="shrink-0 text-[10px] font-bold text-text-primary [font-family:var(--font-dashboard-mono)]">{name}</span>
                <span className="truncate text-[10px] text-slate-500">{meta}</span>
            </div>
            {tag}
        </div>
    );
}

function Body({ children }: { children: ReactNode }) {
    return <div className="flex min-h-0 flex-1 gap-2 bg-[#f4f5f7] p-2 sm:gap-2.5 sm:p-2.5">{children}</div>;
}

function SideColumn({ children }: { children: ReactNode }) {
    return <div className="hidden w-[36%] shrink-0 flex-col gap-2 sm:flex sm:gap-2.5">{children}</div>;
}

function Figures({ rows }: { rows: readonly (readonly [string, string])[] }) {
    return (
        <ul className="flex flex-col gap-1.5 text-[10px]">
            {rows.map(([label, n]) => (
                <li key={label} className="flex items-center justify-between">
                    <span className="text-slate-600">{label}</span>
                    <span className="font-semibold tabular-nums text-text-primary">{n}</span>
                </li>
            ))}
        </ul>
    );
}

const FILE_ICON = <FileSpreadsheet className="h-3 w-3 shrink-0 text-emerald-600 sm:h-3.5 sm:w-3.5" />;
const RUN_STEPS = ['Upload', 'Match columns', 'Review', 'Import'] as const;
const BY_NAME = (
    <Tag tone="green">
        <Check className="h-2.5 w-2.5" />
        By name
    </Tag>
);

/* ── Screen 1: the column mapping ─────────────────────────────────────── */

const MAPPING: readonly { column: string; samples: string; field: string; note: ReactNode }[] = [
    { column: 'Our Ref', samples: 'ACME-014, ACME-017', field: 'Family reference', note: BY_NAME },
    { column: 'Title', samples: 'Coated stent delivery', field: 'Title', note: BY_NAME },
    { column: 'App Type', samples: 'Provisional, PCT', field: 'Filing type', note: BY_NAME },
    { column: 'Country', samples: 'US, WO, EP, JP', field: 'Jurisdiction', note: BY_NAME },
    { column: 'App No', samples: '63/482,193', field: 'Application number', note: BY_NAME },
    { column: 'Filing Dt', samples: '31/01/2026', field: 'Filing date', note: <Tag tone="indigo">Day first</Tag> },
    { column: 'Status', samples: 'Filed, Revivable', field: 'Status', note: BY_NAME },
    { column: 'Partner', samples: 'J. Patel', field: 'Ignore', note: <Tag>Not read</Tag> },
    { column: 'Notes', samples: 'Client call 2 Feb', field: 'Ignore', note: <Tag>Not read</Tag> },
];

function MappingScreen() {
    return (
        <>
            <RecordStrip icon={FILE_ICON} name="docket-export.xlsx" meta="· Filings · Sheet 1 · 312 rows" tag={<Tag tone="indigo">Mapping</Tag>} />
            <StepStrip labels={RUN_STEPS} active={1} />
            <Body>
                <Panel title="Match your columns" right={<Tag tone="green">7 of 9 matched</Tag>} className="flex-1">
                    <div className="grid shrink-0 grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_auto] gap-2 border-b border-card-border bg-slate-50 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.1fr)_auto] sm:px-3">
                        <span>Your column</span>
                        <span className="hidden sm:block">Sample</span>
                        <span>DYI field</span>
                        <span />
                    </div>
                    <ul className="min-h-0 flex-1 divide-y divide-card-border overflow-hidden">
                        {MAPPING.map((m) => (
                            <li key={m.column} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)_auto] items-center gap-2 px-2.5 py-[7px] sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.1fr)_auto] sm:px-3">
                                <span className="truncate text-[10px] font-semibold text-text-primary [font-family:var(--font-dashboard-mono)]">{m.column}</span>
                                <span className="hidden truncate text-[10px] text-slate-500 [font-family:var(--font-dashboard-mono)] sm:block">{m.samples}</span>
                                <span className={`flex min-w-0 items-center justify-between gap-1 rounded border px-1.5 py-0.5 text-[10px] ${m.field === 'Ignore' ? 'border-card-border bg-slate-50 text-slate-500' : 'border-primary/30 bg-white text-text-primary'}`}>
                                    <span className="truncate">{m.field}</span>
                                    <span className="text-[8px] text-slate-400">▾</span>
                                </span>
                                {m.note}
                            </li>
                        ))}
                    </ul>
                </Panel>
                <SideColumn>
                    <Panel title="This mapping" className="flex-1">
                        <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-2.5 sm:p-3">
                            <div>
                                <p className="text-[9px] uppercase tracking-wide text-slate-500">Families grouped by</p>
                                <p className="mt-0.5 text-[10px] font-semibold text-text-primary">Our Ref</p>
                            </div>
                            <div>
                                <p className="text-[9px] uppercase tracking-wide text-slate-500">Date order</p>
                                <p className="mt-0.5 text-[10px] font-semibold text-text-primary">Day first</p>
                                <p className="mt-0.5 text-[10px] leading-snug text-slate-500">31/01/2026 can only be read one way, so every date in the file is read day first.</p>
                            </div>
                            <div>
                                <p className="text-[9px] uppercase tracking-wide text-slate-500">Same value on every row</p>
                                <p className="mt-0.5 text-[10px] text-text-primary">Owner entity: Acme Medical Inc.</p>
                            </div>
                            <div>
                                <p className="text-[9px] uppercase tracking-wide text-slate-500">Layout</p>
                                <p className="mt-0.5 text-[10px] text-text-primary">Sheet 1, headers on row 1</p>
                            </div>
                            <div className="rounded-md border border-card-border bg-slate-50 p-2">
                                <p className="flex items-center gap-1.5 text-[10px] text-text-primary">
                                    <span className="flex h-3 w-3 shrink-0 items-center justify-center rounded-[3px] bg-primary text-white">
                                        <Check className="h-2 w-2" strokeWidth={3} />
                                    </span>
                                    Save this mapping
                                </p>
                                <p className="mt-1 rounded border border-card-border bg-white px-1.5 py-1 text-[10px] text-text-primary">Firm docket export</p>
                            </div>
                            <div className="mt-auto">
                                <FakeButton primary block>Check the rows</FakeButton>
                            </div>
                        </div>
                    </Panel>
                </SideColumn>
            </Body>
        </>
    );
}

/* ── Screen 2: the review ─────────────────────────────────────────────── */

const COUNTS = [
    { label: 'Rows read', value: '312', tone: 'text-text-primary' },
    { label: 'Ready', value: '297', tone: 'text-primary' },
    { label: 'In your docket', value: '12', tone: 'text-slate-600' },
    { label: 'Need a fix', value: '3', tone: 'text-amber-700' },
] as const;

const READY_ROWS = [
    { row: 2, ref: 'ACME-014', type: 'Provisional', country: 'US', becomes: 'New family' },
    { row: 3, ref: 'ACME-014', type: 'PCT', country: 'WO', becomes: 'Adds to ACME-014' },
    { row: 5, ref: 'ACME-017', type: 'Provisional', country: 'US', becomes: 'New family' },
    { row: 6, ref: 'ACME-017', type: 'PCT', country: 'WO', becomes: 'Adds to ACME-017' },
    { row: 7, ref: 'ACME-017', type: 'National', country: 'EP', becomes: 'Adds to ACME-017' },
    { row: 8, ref: 'ACME-017', type: 'National', country: 'JP', becomes: 'Adds to ACME-017' },
    { row: 10, ref: 'ACME-020', type: 'Provisional', country: 'US', becomes: 'New family' },
    { row: 11, ref: 'ACME-020', type: 'PCT', country: 'WO', becomes: 'Adds to ACME-020' },
    { row: 12, ref: 'ACME-020', type: 'National', country: 'US', becomes: 'Adds to ACME-020' },
    { row: 13, ref: 'ACME-020', type: 'National', country: 'CN', becomes: 'Adds to ACME-020' },
    { row: 15, ref: 'ACME-022', type: 'Provisional', country: 'US', becomes: 'New family' },
    { row: 16, ref: 'ACME-022', type: 'PCT', country: 'WO', becomes: 'Adds to ACME-022' },
] as const;

function ReviewScreen() {
    return (
        <>
            <RecordStrip icon={FILE_ICON} name="docket-export.xlsx" meta="· Filings · nothing written yet" tag={<Tag tone="amber">Ready for review</Tag>} />
            <StepStrip labels={RUN_STEPS} active={2} />
            <Body>
                <Panel title="Rows" right={<Tag tone="indigo">Ready 297</Tag>} className="flex-1">
                    <div className="grid shrink-0 grid-cols-4 gap-1.5 border-b border-card-border p-2 sm:p-2.5">
                        {COUNTS.map((c) => (
                            <div key={c.label} className="rounded-md border border-card-border px-1.5 py-1.5 sm:px-2">
                                <p className="truncate text-[9px] leading-tight text-slate-500">{c.label}</p>
                                <p className={`mt-0.5 text-[13px] font-semibold tabular-nums leading-none ${c.tone}`}>{c.value}</p>
                            </div>
                        ))}
                    </div>
                    <ul className="min-h-0 flex-1 divide-y divide-card-border overflow-hidden">
                        {READY_ROWS.map((r) => (
                            <li key={r.row} className="grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,0.9fr)_1.6rem_minmax(0,1.2fr)] items-center gap-1.5 px-2.5 py-[6px] text-[10px] sm:px-3">
                                <span className="tabular-nums text-slate-400">{r.row}</span>
                                <span className="truncate font-semibold text-text-primary [font-family:var(--font-dashboard-mono)]">{r.ref}</span>
                                <span className="truncate text-slate-600">{r.type}</span>
                                <span className="text-slate-600 [font-family:var(--font-dashboard-mono)]">{r.country}</span>
                                <span className="flex justify-end">
                                    <Tag tone={r.becomes === 'New family' ? 'indigo' : 'grey'}>{r.becomes}</Tag>
                                </span>
                            </li>
                        ))}
                    </ul>
                </Panel>
                <SideColumn>
                    <Panel title="1 question" right={<CircleHelp className="h-3 w-3 text-primary" />}>
                        <div className="p-2.5 sm:p-3">
                            <p className="text-[10px] font-semibold text-text-primary">What does &ldquo;Revivable&rdquo; mean for a national case?</p>
                            <p className="mt-0.5 text-[10px] leading-snug text-slate-500">6 rows use this word.</p>
                            <div className="mt-1.5 flex flex-col gap-1 text-[10px] text-text-primary">
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full border-[3px] border-primary bg-white" />
                                    Abandoned
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full border border-slate-300 bg-white" />
                                    Refused
                                </span>
                            </div>
                        </div>
                    </Panel>
                    <Panel title="Will create" className="flex-1">
                        <div className="flex min-h-0 flex-1 flex-col p-2.5 sm:p-3">
                            <Figures rows={[['Families', '41'], ['Provisionals', '64'], ['PCT filings', '52'], ['National cases', '181']]} />
                            <div className="mt-auto flex flex-col gap-1.5 pt-2">
                                <FakeButton primary block>Import 297 rows</FakeButton>
                                <FakeButton block>Change the mapping</FakeButton>
                            </div>
                        </div>
                    </Panel>
                </SideColumn>
            </Body>
        </>
    );
}

/* ── Screen 3: the result ─────────────────────────────────────────────── */

const BATCHES = ['Batch 1 · 100 records', 'Batch 2 · 100 records', 'Batch 3 · 97 records'] as const;

const NOT_IMPORTED = [
    { row: 18, reason: 'Country is missing' },
    { row: 44, reason: '31/02/2025 is not a real date' },
    { row: 201, reason: 'Application number is required' },
] as const;

function SmallHeading({ children }: { children: ReactNode }) {
    return <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">{children}</p>;
}

function ResultScreen() {
    return (
        <>
            <RecordStrip
                icon={FILE_ICON}
                name="docket-export.xlsx"
                meta="· Filings · 297 written"
                tag={
                    <Tag tone="green">
                        <Check className="h-2.5 w-2.5" />
                        Finished
                    </Tag>
                }
            />
            <StepStrip labels={RUN_STEPS} active={4} />
            <Body>
                <Panel title="Import finished" right={<span className="hidden text-[10px] text-slate-500 sm:inline">297 written · 12 skipped · 3 not imported</span>} className="flex-1">
                    <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden p-2.5 sm:p-3">
                        <div>
                            <SmallHeading>Created</SmallHeading>
                            <div className="mt-1 flex flex-wrap gap-1">
                                {['41 families', '64 provisionals', '52 PCT filings', '181 national cases'].map((c) => (
                                    <FakeButton key={c}>
                                        <Eye className="h-2.5 w-2.5 text-slate-400" />
                                        {c}
                                    </FakeButton>
                                ))}
                            </div>
                        </div>
                        <div>
                            <SmallHeading>Written in batches</SmallHeading>
                            <ul className="mt-1 flex flex-col gap-1">
                                {BATCHES.map((b) => (
                                    <li key={b} className="flex items-center gap-2 rounded-md border border-card-border px-2 py-1 text-[10px]">
                                        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                                            <Check className="h-2 w-2" strokeWidth={3} />
                                        </span>
                                        <span className="flex-1 text-text-primary">{b}</span>
                                        <span className="text-slate-400">Written</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <SmallHeading>Not imported, returned to you</SmallHeading>
                            <ul className="mt-1 flex flex-col gap-1">
                                {NOT_IMPORTED.map((n) => (
                                    <li key={n.row} className="flex items-center gap-2 rounded-md border border-amber-500/25 bg-amber-50/60 px-2 py-1 text-[10px]">
                                        <span className="w-12 shrink-0 tabular-nums text-slate-500">Row {n.row}</span>
                                        <span className="truncate text-text-primary">{n.reason}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <p className="mt-auto flex items-center justify-between gap-2 rounded-md bg-slate-50 px-2 py-1.5 text-[10px] text-slate-600">
                            <span>12 rows skipped: already in your docket, left as they are</span>
                            <span className="shrink-0 font-medium text-primary">Show</span>
                        </p>
                    </div>
                </Panel>
                <SideColumn>
                    <Panel title="Deadline emails" right={<PauseCircle className="h-3 w-3 text-amber-600" />}>
                        <div className="p-2.5 sm:p-3">
                            <Tag tone="amber">Held for 14 days</Tag>
                            <p className="mt-1.5 text-[10px] leading-snug text-slate-600">126 upcoming deadlines are waiting while you check the result.</p>
                            <div className="mt-2">
                                <FakeButton block>Release now</FakeButton>
                            </div>
                        </div>
                    </Panel>
                    <Panel title="Records" className="flex-1">
                        <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-2.5 sm:p-3">
                            <FakeButton block>
                                <Download className="h-2.5 w-2.5" />
                                Account of the import
                            </FakeButton>
                            <FakeButton block>
                                <FileSpreadsheet className="h-2.5 w-2.5" />
                                3 rows not imported
                            </FakeButton>
                            <div className="mt-1">
                                <p className="text-[9px] uppercase tracking-wide text-slate-500">The account shows</p>
                                <ul className="mt-1 flex flex-col gap-1 text-[10px] leading-snug text-slate-600">
                                    <li>Every row and what became of it</li>
                                    <li>The mapping and the answers used</li>
                                    <li>Who confirmed the import, and when</li>
                                </ul>
                            </div>
                            <p className="mt-auto flex items-start gap-1.5 pt-2 text-[10px] leading-snug text-slate-500">
                                <ShieldCheck className="mt-px h-3 w-3 shrink-0 text-emerald-600" />
                                Recorded in the audit trail
                            </p>
                        </div>
                    </Panel>
                </SideColumn>
            </Body>
        </>
    );
}

/* ── Screen 4: the bulk USPTO import ──────────────────────────────────── */

const NUMBERS: readonly { number: string; does: string; tone: Tone }[] = [
    { number: '17/482,193', does: 'Will be imported', tone: 'indigo' },
    { number: '17/530,118', does: 'Will be imported', tone: 'indigo' },
    { number: '16/998,204', does: 'In your docket, linked', tone: 'grey' },
    { number: '11,234,567', does: 'Patent, will be imported', tone: 'indigo' },
    { number: 'PCT/US2024/051234', does: 'Not a US application', tone: 'amber' },
    { number: '17/482,193', does: 'Listed twice', tone: 'grey' },
    { number: '18/004,551', does: 'Will be imported', tone: 'indigo' },
    { number: '29/845,220', does: 'Will be imported', tone: 'indigo' },
    { number: '18/211,067', does: 'Will be imported', tone: 'indigo' },
    { number: '16/774,309', does: 'In your docket, linked', tone: 'grey' },
    { number: '17/915,442', does: 'Will be imported', tone: 'indigo' },
    { number: '18/320,786', does: 'Will be imported', tone: 'indigo' },
    { number: '17/688,014', does: 'Will be imported', tone: 'indigo' },
];

function UsptoScreen() {
    return (
        <>
            <RecordStrip icon={<Hash className="h-3 w-3 shrink-0 text-primary sm:h-3.5 sm:w-3.5" />} name="Bulk import" meta="· 500 numbers pasted" tag={<Tag tone="amber">Preview</Tag>} />
            <StepStrip labels={['Paste', 'Preview', 'Import']} active={1} />
            <Body>
                <Panel title="What each number will do" right={<Tag tone="indigo">500 numbers</Tag>} className="flex-1">
                    <ul className="min-h-0 flex-1 divide-y divide-card-border overflow-hidden">
                        {NUMBERS.map((n, i) => (
                            <li key={`${n.number}-${i}`} className="flex items-center justify-between gap-2 px-2.5 py-[7px] sm:px-3">
                                <span className="flex min-w-0 items-center gap-2">
                                    <span className="w-5 shrink-0 text-[10px] tabular-nums text-slate-400">{i + 1}</span>
                                    <span className="truncate text-[10px] font-semibold text-text-primary [font-family:var(--font-dashboard-mono)]">{n.number}</span>
                                </span>
                                <Tag tone={n.tone}>{n.does}</Tag>
                            </li>
                        ))}
                    </ul>
                </Panel>
                <SideColumn>
                    <Panel title="Summary">
                        <div className="p-2.5 sm:p-3">
                            <Figures rows={[['Will be imported', '482'], ['Will be linked', '9'], ['Listed twice', '4'], ['Cannot be imported', '5']]} />
                        </div>
                    </Panel>
                    <Panel title="Before you confirm" className="flex-1">
                        <div className="flex min-h-0 flex-1 flex-col gap-2 p-2.5 sm:p-3">
                            <div>
                                <p className="text-[9px] uppercase tracking-wide text-slate-500">New cases go into</p>
                                <p className="mt-0.5 text-[10px] font-semibold text-text-primary">ACME-014 · Coated stent delivery</p>
                            </div>
                            <div className="flex items-center justify-between gap-2 rounded-md border border-card-border bg-slate-50 px-2 py-1.5">
                                <span className="text-[10px] text-text-primary">Track these applications</span>
                                <span className="relative h-3 w-5 shrink-0 rounded-full bg-primary">
                                    <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-white" />
                                </span>
                            </div>
                            <div>
                                <p className="text-[9px] uppercase tracking-wide text-slate-500">Office actions</p>
                                <p className="mt-0.5 text-[10px] leading-snug text-slate-600">Chosen afterwards from each application&rsquo;s USPTO record.</p>
                            </div>
                            <p className="text-[10px] leading-snug text-slate-600">Uses 1,446 of the 87,210 USPTO calls left this week.</p>
                            <div className="mt-auto">
                                <FakeButton primary block>Confirm import</FakeButton>
                            </div>
                        </div>
                    </Panel>
                </SideColumn>
            </Body>
        </>
    );
}

const SCREENS: Record<StepId, { screen: string; url: string; record: string; render: () => ReactNode }> = {
    map: { screen: 'Import · Match columns', url: 'acme.designyourinvention.com/import', record: 'IMPORT-0007', render: MappingScreen },
    review: { screen: 'Import · Review', url: 'acme.designyourinvention.com/import', record: 'IMPORT-0007', render: ReviewScreen },
    result: { screen: 'Import · Result', url: 'acme.designyourinvention.com/import', record: 'IMPORT-0007', render: ResultScreen },
    uspto: { screen: 'USPTO · Bulk import', url: 'acme.designyourinvention.com/uspto/bulk', record: 'BULK-0003', render: UsptoScreen },
};

/* ── The tabs and the frame ───────────────────────────────────────────── */

/* The site's easing, as in FadeIn and the other animated scenes. */
const EASE = [0.21, 0.47, 0.32, 0.98] as const;

/* How long a step stays before the next one plays, and how long a step the
   visitor chose stays before the loop takes over again. */
const AUTO_MS = 6500;
const CHOSEN_MS = 14000;

export function ImportScreens() {
    const [active, setActive] = useState(0);
    const [dwell, setDwell] = useState(AUTO_MS);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [pageVisible, setPageVisible] = useState(true);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const reduceMotion = Boolean(useReducedMotion());
    const inView = useInView(rootRef, { amount: 0.35 });
    const current = SCREENS[STEPS[active].id];

    /* The loop runs only while the section is on screen and nobody is using
       it, and never for a visitor who asked for reduced motion. */
    const playing = !reduceMotion && inView && pageVisible && !hovered && !focused;

    useEffect(() => {
        const onVisibility = () => setPageVisible(!document.hidden);
        document.addEventListener('visibilitychange', onVisibility);
        return () => document.removeEventListener('visibilitychange', onVisibility);
    }, []);

    useEffect(() => {
        if (!playing) return;
        const timer = window.setTimeout(() => {
            setDwell(AUTO_MS);
            setActive((value) => (value + 1) % STEPS.length);
        }, dwell);
        return () => window.clearTimeout(timer);
    }, [playing, active, dwell]);

    /* A step the visitor chose stays longer than one the loop reached. */
    const choose = (index: number) => {
        setActive(index);
        setDwell(CHOSEN_MS);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        let next: number | null = null;
        if (event.key in keys) next = (index + keys[event.key] + STEPS.length) % STEPS.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = STEPS.length - 1;
        if (next === null) return;
        event.preventDefault();
        choose(next);
        tabRefs.current[next]?.focus();
    };

    return (
        <div
            ref={rootRef}
            /* A mouse over the section, or keyboard focus inside it, holds the
               loop. A tap does neither, so on a phone the loop carries on
               after the chosen step has had its longer stay. */
            onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setHovered(true);
            }}
            onPointerLeave={() => setHovered(false)}
            onFocus={(event) => {
                if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) setFocused(true);
            }}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
            className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
        >
            {/* The steps, as tabs. Each keeps its text in the page for readers and search. */}
            <div role="tablist" aria-label="Portfolio import steps" aria-orientation="vertical" className="flex flex-col gap-2 lg:justify-between">
                {STEPS.map((step, i) => {
                    const selected = i === active;
                    return (
                        <div
                            key={step.id}
                            className={`relative overflow-hidden rounded-xl border transition-[background-color,border-color,box-shadow] duration-500 ease-out motion-reduce:transition-none ${selected ? 'border-primary/30 bg-white shadow-lg shadow-primary/[0.06]' : 'border-transparent hover:border-card-border hover:bg-white/60'}`}
                        >
                            <button
                                ref={(el) => {
                                    tabRefs.current[i] = el;
                                }}
                                type="button"
                                role="tab"
                                id={`import-tab-${step.id}`}
                                aria-selected={selected}
                                aria-controls={`import-panel-${step.id}`}
                                tabIndex={selected ? 0 : -1}
                                onClick={() => choose(i)}
                                onKeyDown={(e) => onKeyDown(e, i)}
                                className="flex w-full cursor-pointer items-baseline gap-3 rounded-xl px-5 pt-4 pb-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                                <span className={`text-base font-semibold tabular-nums transition-colors duration-500 motion-reduce:transition-none [font-family:var(--font-display)] ${selected ? 'text-primary' : 'text-text-muted'}`}>3.{i + 1}</span>
                                <span className="min-w-0">
                                    <span className={`block text-lg font-bold transition-colors duration-500 motion-reduce:transition-none [font-family:var(--font-display)] ${selected ? 'text-text-primary' : 'text-text-secondary'}`}>{step.title}</span>
                                    <span className="mt-0.5 block text-sm italic text-text-secondary [font-family:var(--font-body)]">{step.subtitle}</span>
                                </span>
                            </button>
                            {/* The details open and close by height, so the cards
                                below glide instead of jumping. */}
                            <motion.div
                                initial={false}
                                animate={{ height: selected ? 'auto' : 0, opacity: selected ? 1 : 0 }}
                                transition={{
                                    height: { duration: reduceMotion ? 0 : 0.5, ease: EASE },
                                    opacity: { duration: reduceMotion ? 0 : 0.35, delay: selected && !reduceMotion ? 0.12 : 0, ease: EASE },
                                }}
                                aria-hidden={!selected}
                                className="overflow-hidden"
                            >
                                <ul className="flex flex-col gap-1.5 px-5 pb-4 pl-[3.25rem]">
                                    {step.details.map((d) => (
                                        <li key={d} className="relative text-[13px] leading-relaxed text-text-secondary [font-family:var(--font-body)] before:absolute before:top-[0.6em] before:-left-3 before:h-1 before:w-1 before:rounded-full before:bg-primary/50">
                                            {d}
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                            {/* A hairline that fills while the step is on show, so the
                                change to the next one is expected, not sudden. */}
                            {selected && playing ? (
                                <motion.span
                                    key={`${step.id}-${dwell}`}
                                    aria-hidden="true"
                                    initial={{ scaleX: 0, opacity: 0 }}
                                    animate={{ scaleX: 1, opacity: 1 }}
                                    transition={{ scaleX: { duration: dwell / 1000, ease: 'linear' }, opacity: { duration: 0.4 } }}
                                    className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-primary/35"
                                />
                            ) : null}
                        </div>
                    );
                })}
            </div>

            {/* The screen for the chosen step: a fixed height on phones, the
                height of the steps beside it on desktop, filled edge to edge.
                The screens are stacked, and the chosen one fades and rises in
                as the one before it fades out. */}
            <div className="flex min-w-0">
                <div className="flex h-[440px] w-full select-none flex-col overflow-hidden rounded-xl border border-card-border bg-[#f8f8fa] shadow-2xl shadow-black/10 [font-family:var(--font-dashboard)] sm:h-[510px]">
                    <BrowserMockupChrome url={current.url} record={current.record} screen={current.screen} />
                    <div className="relative min-h-0 flex-1">
                        {STEPS.map((step) => {
                            const shown = step.id === STEPS[active].id;
                            return (
                                <motion.div
                                    key={step.id}
                                    role="tabpanel"
                                    id={`import-panel-${step.id}`}
                                    aria-labelledby={`import-tab-${step.id}`}
                                    aria-hidden={!shown}
                                    inert={!shown}
                                    initial={false}
                                    animate={
                                        shown
                                            ? { opacity: 1, y: 0, scale: 1, visibility: 'visible' }
                                            : { opacity: 0, y: 10, scale: 0.985, transitionEnd: { visibility: 'hidden' } }
                                    }
                                    transition={{
                                        duration: reduceMotion ? 0 : shown ? 0.55 : 0.3,
                                        delay: shown && !reduceMotion ? 0.1 : 0,
                                        ease: EASE,
                                    }}
                                    className="absolute inset-0 flex min-h-0 flex-col"
                                >
                                    {SCREENS[step.id].render()}
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
