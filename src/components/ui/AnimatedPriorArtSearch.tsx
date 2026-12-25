'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, ChevronDown, Clock3, ExternalLink, FileText, Info, Lightbulb, Plus, Search, XCircle } from 'lucide-react';
import { BrowserMockupChrome } from './BrowserMockupChrome';

/* ── Animated prior-art search (home section) ──
   The in-app prior-art search, told in the same 13.8s loop as the AI drafting
   and office action mockups, with the same stage strip and transitions:
     concepts    (0)     two concepts are built with their synonyms, then
                         Search full text (US) is turned on (1900)
     search      (2900)  the description search runs in the background
     matches     (4700)  each result shows the passage that matched in its
                         description; Read is picked on the first (6000)
     read        (6800)  the description opens, then moves to the matched
                         passage with the terms highlighted (7700)
     papers      (9500)  the Papers tab, and a paper saved to the family
                         as non-patent prior art (10700)
     fadeout     (12000) idle (13000), loop at 13800ms.
   The background search takes one to three minutes in the app; the elapsed
   clock is shortened here. Publications, applicants, papers and authors are
   fictional. Labels follow the app's own screens. */

const EASE = [0.21, 0.47, 0.32, 0.98] as const;
const MOCKUP_HEIGHT = 'h-[440px] sm:h-[480px] lg:h-[520px]';
const RECORD = 'DEMO-PAS-001';

type Stage = 'concepts' | 'search' | 'matches' | 'read' | 'papers' | 'fadeout' | 'idle';
type VisibleStage = Exclude<Stage, 'fadeout' | 'idle'>;

interface Frame {
    stage: Stage;
    step: number;
}

/* [ms, stage, step]. A step is a beat inside a stage. */
const TIMELINE: [number, Stage, number][] = [
    [500, 'concepts', 1],
    [1200, 'concepts', 2],
    [1900, 'concepts', 3],
    [2900, 'search', 0],
    [3500, 'search', 1],
    [4100, 'search', 2],
    [4700, 'matches', 0],
    [6000, 'matches', 1],
    [6800, 'read', 0],
    [7700, 'read', 1],
    [9500, 'papers', 0],
    [10700, 'papers', 1],
    [12000, 'fadeout', 0],
    [13000, 'idle', 0],
];
const T_LOOP = 13800;

/* Reduced motion shows the matches: the frame that carries the most story. */
const STATIC_FRAME: Frame = { stage: 'matches', step: 0 };

const STAGES: { key: VisibleStage; label: string }[] = [
    { key: 'concepts', label: 'Concepts' },
    { key: 'search', label: 'Search' },
    { key: 'matches', label: 'Matches' },
    { key: 'read', label: 'Read' },
    { key: 'papers', label: 'Papers' },
];

const CONCEPTS: { label: string; terms: string[] }[] = [
    { label: 'Concept 1', terms: ['"lipid nanoparticle"', 'LNP'] },
    { label: 'Concept 2', terms: ['mRNA', '"messenger RNA"'] },
];

const QUERY_SENT = ['Nothing to search yet.', '("lipid nanoparticle" OR LNP)', '("lipid nanoparticle" OR LNP) (mRNA OR "messenger RNA")'];

/* Search progress per beat of the search stage. */
const SEARCH_BEATS = [
    { elapsed: '0:04', width: '18%' },
    { elapsed: '0:58', width: '52%' },
    { elapsed: '1:52', width: '88%' },
];

/* A passage as the app prints it: plain text with the search terms marked. */
type Passage = { text: string; hit?: boolean }[];

interface Match {
    number: string;
    kind: string;
    status: string;
    title: string;
    applicant: string;
    passage: Passage;
    hits: [string, string];
}

const MATCHES: Match[] = [
    {
        number: 'US-DEMO-0417-A1',
        kind: 'A1',
        status: 'Application',
        title: 'Ionizable lipid compositions for intracellular delivery of nucleic acids',
        applicant: 'HALDEN THERAPEUTICS INC',
        passage: [
            { text: '... carrying ' },
            { text: 'mRNA', hit: true },
            { text: ' across the cell membrane remains the main obstacle. ' },
            { text: 'Lipid nanoparticles', hit: true },
            { text: ' (' },
            { text: 'LNPs', hit: true },
            { text: ') protect the strand from nucleases and release it after endocytosis ...' },
        ],
        hits: ['lipid-nanoparticle OR lnp 131', 'mrna OR messenger-rna 293'],
    },
    {
        number: 'US-DEMO-0388-B2',
        kind: 'B2',
        status: 'Granted',
        title: 'Thermostable vaccine formulation and method of manufacture',
        applicant: 'CORVANE BIOSCIENCES',
        passage: [
            { text: '... the ' },
            { text: 'messenger RNA', hit: true },
            { text: ' is encapsulated in an ' },
            { text: 'LNP', hit: true },
            { text: ' that keeps its potency for six months at 2 to 8 degrees C ...' },
        ],
        hits: ['lipid-nanoparticle OR lnp 42', 'mrna OR messenger-rna 187'],
    },
    {
        number: 'US-DEMO-0251-A1',
        kind: 'A1',
        status: 'Application',
        title: 'Nebulized nucleic acid compositions for pulmonary administration',
        applicant: 'MERIDIAN RNA LABS',
        passage: [
            { text: '... aerosol droplets of ' },
            { text: 'lipid nanoparticles', hit: true },
            { text: ' reach the lower airways, where the ' },
            { text: 'mRNA', hit: true },
            { text: ' is translated ...' },
        ],
        hits: ['lipid-nanoparticle OR lnp 19', 'mrna OR messenger-rna 76'],
    },
];

const PAPERS = [
    {
        type: 'review',
        title: 'Lipid nanoparticles as carriers for mRNA therapeutics',
        authors: 'A. Moreau, K. Sato, L. Brennan et al.',
        source: 'RNA Delivery Reviews · 2021',
        doi: '10.5555/demo.2021.0417',
        cited: '1,204',
    },
    {
        type: 'article',
        title: 'Ionizable lipid structure and endosomal escape of mRNA',
        authors: 'R. Okafor, T. Lindqvist',
        source: 'Nanomedicine Letters · 2019',
        doi: '10.5555/demo.2019.0388',
        cited: '388',
    },
    {
        type: 'article',
        title: 'Inhaled lipid nanoparticle mRNA in a murine lung model',
        authors: 'J. Castillo, M. Novak et al.',
        source: 'Pulmonary Delivery Research · 2023',
        doi: '10.5555/demo.2023.0251',
        cited: '57',
    },
];

function browserUrl(stage: VisibleStage) {
    switch (stage) {
        case 'concepts': return 'app.designyourinvention.com/prior-art/search?view=builder';
        case 'search':
        case 'matches': return 'app.designyourinvention.com/prior-art/search?view=builder&fullText=on';
        case 'read': return `app.designyourinvention.com/patents/${MATCHES[0].number}#description`;
        case 'papers': return 'app.designyourinvention.com/prior-art/search?corpus=papers';
    }
}

export function AnimatedPriorArtSearch({ heightClass = MOCKUP_HEIGHT }: { heightClass?: string } = {}) {
    const [frame, setFrame] = useState<Frame>({ stage: 'concepts', step: 0 });
    const [reducedMotion, setReducedMotion] = useState(false);

    const runCycle = useCallback(() => {
        setFrame({ stage: 'concepts', step: 0 });
        return TIMELINE.map(([ms, stage, step]) => setTimeout(() => setFrame({ stage, step }), ms));
    }, []);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        if (reducedMotion) {
            setFrame(STATIC_FRAME);
            return;
        }
        let timers = runCycle();
        const interval = setInterval(() => {
            timers.forEach(clearTimeout);
            timers = runCycle();
        }, T_LOOP);
        return () => {
            timers.forEach(clearTimeout);
            clearInterval(interval);
        };
    }, [runCycle, reducedMotion]);

    const { stage, step } = frame;
    const hidden = stage === 'fadeout' || stage === 'idle';
    /* While fading out, hold the last stage on screen. */
    const shown: VisibleStage = hidden ? 'papers' : stage;
    const shownStep = hidden ? 1 : step;
    const activeIndex = STAGES.findIndex(s => s.key === shown);

    return (
        <div
            aria-hidden="true"
            role="img"
            className={`relative flex select-none flex-col overflow-hidden rounded-xl border border-card-border bg-[#f8f8fa] shadow-2xl shadow-black/10 [font-family:var(--font-dashboard)] ${heightClass}`}
        >
            <BrowserMockupChrome url={browserUrl(shown)} record={RECORD} screen="Prior art search" />

            {/* Page header: the title and the three corpora */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-card-border bg-white px-2.5 py-2 sm:px-3">
                <div className="flex min-w-0 items-center gap-1.5">
                    <Search className="h-3 w-3 shrink-0 text-slate-500 sm:h-3.5 sm:w-3.5" />
                    <span className="shrink-0 text-[10px] font-bold text-text-primary sm:text-[11px]">Prior Art Search</span>
                    <span className="hidden truncate text-[10px] text-slate-500 sm:inline sm:text-[9px]">· 66 of 20,000 searches</span>
                </div>
                <div className="flex shrink-0 items-center rounded-md border border-card-border bg-slate-50 p-0.5">
                    {(['Patents', 'Papers', 'Trials'] as const).map(tab => {
                        const active = tab === (shown === 'papers' ? 'Papers' : 'Patents');
                        return (
                            <span
                                key={tab}
                                className={`rounded px-1.5 py-0.5 text-[10px] transition-colors duration-300 sm:px-2 sm:text-[9px] ${active ? 'bg-white font-semibold text-text-primary shadow-sm' : 'text-slate-500'}`}
                            >
                                {tab}
                            </span>
                        );
                    })}
                </div>
            </div>

            {/* Stage strip */}
            <div className="flex shrink-0 items-center gap-1.5 border-b border-card-border bg-white px-2.5 py-1.5 sm:gap-2 sm:px-3">
                {STAGES.map((s, i) => {
                    const done = i < activeIndex;
                    const active = i === activeIndex;
                    return (
                        <div key={s.key} className="flex min-w-0 flex-1 items-center gap-1 last:flex-none sm:gap-1.5">
                            <span className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors duration-300 sm:h-4 sm:w-4 sm:text-[8px] ${done ? 'bg-emerald-600 text-white' : active ? 'bg-primary text-white ring-2 ring-primary/20' : 'border border-slate-300 bg-white text-slate-400'}`}>
                                {done ? <Check className="h-2 w-2 sm:h-2.5 sm:w-2.5" strokeWidth={3} /> : i + 1}
                            </span>
                            <span className={`hidden shrink-0 text-[10px] transition-colors duration-300 min-[400px]:inline sm:text-[9px] ${active ? 'font-semibold text-primary' : done ? 'text-text-primary' : 'text-slate-400'}`}>{s.label}</span>
                            {i < STAGES.length - 1 && <span className={`h-px min-w-1 flex-1 transition-colors duration-300 ${done ? 'bg-emerald-500/60' : 'bg-slate-200'}`} />}
                        </div>
                    );
                })}
            </div>

            {/* Body */}
            <motion.div
                className="flex min-h-0 flex-1 bg-[#f4f5f7] p-2 sm:p-2.5"
                animate={{ opacity: hidden ? 0 : 1 }}
                transition={{ duration: 0.45, ease: EASE }}
            >
                <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-card-border bg-white shadow-sm">
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                            key={shown}
                            className="flex min-h-0 flex-1 flex-col"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, transition: { duration: 0.12 } }}
                            transition={{ duration: 0.35, delay: 0.1, ease: EASE }}
                        >
                            {shown === 'concepts' && <ConceptsStage step={shownStep} />}
                            {shown === 'search' && <SearchStage step={shownStep} />}
                            {shown === 'matches' && <MatchesStage step={shownStep} />}
                            {shown === 'read' && <ReadStage step={shownStep} />}
                            {shown === 'papers' && <PapersStage step={shownStep} />}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}

/* ── Stages ── */

function StageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
    return (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-card-border px-2.5 py-2 sm:px-3">
            <p className="truncate text-[10px] font-bold text-text-primary sm:text-[11px]">{title}</p>
            {children}
        </div>
    );
}

/* step 0: empty builder; 1: concept 1 lands; 2: concept 2 lands;
   3: Search full text (US) is on. */
function ConceptsStage({ step }: { step: number }) {
    const filled = Math.min(step, 2);
    const fullText = step >= 3;
    return (
        <>
            <StageHeader title="Build the search">
                <div className="flex shrink-0 items-center gap-1">
                    <span className="hidden items-center gap-1 rounded border border-card-border px-1.5 py-px text-[10px] text-slate-600 sm:inline-flex sm:text-[9px]">
                        Title + Abstract
                        <ChevronDown className="h-2.5 w-2.5" />
                    </span>
                    <span className="inline-flex items-center rounded border border-card-border bg-slate-50 p-px text-[10px] sm:text-[9px]">
                        <span className="px-1.5 text-slate-500">Text</span>
                        <span className="rounded-sm bg-white px-1.5 font-semibold text-primary shadow-sm">Builder</span>
                    </span>
                </div>
            </StageHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-2 sm:gap-2 sm:p-2.5">
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2">
                    {CONCEPTS.map((concept, i) => {
                        const show = i < filled;
                        return (
                            <div key={concept.label}>
                                <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-500 sm:text-[8px]">
                                    {i > 0 && <span className="mr-1 font-bold text-primary">AND</span>}
                                    {concept.label}
                                </p>
                                <div className={`flex min-h-7 flex-wrap items-center gap-1 rounded-md border px-1.5 py-1 transition-colors duration-300 ${i === filled - 1 && !fullText ? 'border-primary ring-2 ring-primary/15' : 'border-card-border'}`}>
                                    {show ? (
                                        concept.terms.map((term, t) => (
                                            <motion.span
                                                key={term}
                                                initial={{ opacity: 0, scale: 0.92 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ duration: 0.25, delay: t * 0.22, ease: EASE }}
                                            >
                                                <Tag>{term}<span className="ml-1 text-slate-400">x</span></Tag>
                                            </motion.span>
                                        ))
                                    ) : (
                                        <span className="truncate text-[10px] text-slate-400 sm:text-[9px]">Type a word or a phrase, then press Enter</span>
                                    )}
                                    {show && <span className="text-[10px] text-slate-400 sm:text-[9px]">Add a synonym</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded border border-card-border px-1.5 py-px text-[10px] text-slate-600 sm:text-[9px]">
                        <Plus className="h-2.5 w-2.5" />Add a concept
                    </span>
                    <span className="text-[10px] text-slate-500 sm:text-[9px]">{filled} of 8 concepts used</span>
                </div>

                {/* The builder's other rules, left empty in this search. */}
                <div className="hidden grid-cols-2 gap-2 sm:grid">
                    <div>
                        <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-500 sm:text-[8px]">Exclude</p>
                        <p className="truncate rounded-md border border-card-border px-1.5 py-1 text-[10px] text-slate-400 sm:text-[9px]">Words or phrases the result must not contain</p>
                    </div>
                    <div>
                        <p className="mb-1 text-[10px] uppercase tracking-wide text-slate-500 sm:text-[8px]">Near</p>
                        <p className="flex items-center gap-1 text-[10px] text-slate-500 sm:text-[9px]">
                            <span className="min-w-0 flex-1 truncate rounded-md border border-card-border px-1.5 py-1 text-slate-400">Word</span>
                            within 5 words of
                            <span className="min-w-0 flex-1 truncate rounded-md border border-card-border px-1.5 py-1 text-slate-400">Word</span>
                        </p>
                    </div>
                </div>

                <div>
                    <div className="mb-1 flex items-center justify-between">
                        <p className="text-[10px] uppercase tracking-wide text-slate-500 sm:text-[8px]">Query sent</p>
                        <span className="text-[10px] text-slate-400 [font-family:var(--font-dashboard-mono)] sm:text-[8px]">{filled === 2 ? 55 : filled === 1 ? 28 : 0} / 500</span>
                    </div>
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.p
                            key={filled}
                            className={`truncate rounded-md border border-card-border bg-slate-50 px-2 py-1.5 text-[10px] [font-family:var(--font-dashboard-mono)] sm:text-[9px] ${filled ? 'text-text-primary' : 'text-slate-400'}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, transition: { duration: 0.1 } }}
                            transition={{ duration: 0.25 }}
                        >
                            {QUERY_SENT[filled]}
                        </motion.p>
                    </AnimatePresence>
                    <motion.div
                        className="overflow-hidden"
                        initial={false}
                        animate={{ height: fullText ? 'auto' : 0, opacity: fullText ? 1 : 0 }}
                        transition={{ duration: 0.28, ease: EASE }}
                    >
                        <p className="mt-1.5 flex items-start gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2 py-1.5 text-[10px] leading-snug text-slate-700 sm:text-[9px]">
                            <Info className="mt-px h-3 w-3 shrink-0 text-blue-600" />
                            Full-text search cannot require an exact phrase yet. These are searched as all their words, in any order.
                        </p>
                    </motion.div>
                </div>

                <div className="mt-auto rounded-md border border-card-border px-2 py-1.5 sm:px-2.5">
                    <p className="text-[10px] uppercase tracking-wide text-slate-500 sm:text-[8px]">Options</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="hidden sm:inline-flex"><Switch on={false} label="One result per family" /></span>
                        <Switch on label="Expand synonyms" />
                        <Switch on={fullText} label="Search full text (US)" emphasis={step === 2} />
                    </div>
                    <p className="mt-1 hidden text-[10px] leading-snug text-slate-500 sm:block sm:text-[8px]">
                        Reads the description text of US publications. Takes one to three minutes.
                    </p>
                </div>

                <div className="flex shrink-0 justify-end">
                    <span className={`inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[10px] font-semibold text-white transition-shadow duration-300 sm:text-[9px] ${fullText ? 'shadow-md shadow-primary/30 ring-2 ring-primary/25' : ''}`}>
                        <Search className="h-3 w-3" />Search
                    </span>
                </div>
            </div>
        </>
    );
}

/* step 0-2: the background search moves on; the elapsed clock is shortened. */
function SearchStage({ step }: { step: number }) {
    const beat = SEARCH_BEATS[Math.min(step, SEARCH_BEATS.length - 1)];
    return (
        <>
            <StageHeader title="Full text (US)">
                <Tag tone="blue">Running in the background</Tag>
            </StageHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-2 p-2 sm:p-2.5">
                <div className="rounded-md border border-primary/25 bg-primary/[0.03] p-2 sm:p-2.5">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-[10px] font-semibold text-text-primary sm:text-[11px]">
                                <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-primary" />
                                Searching US descriptions
                            </p>
                            <p className="mt-0.5 text-[10px] text-slate-500 sm:text-[9px]">This can take up to three minutes.</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-red-200 px-1.5 py-0.5 text-[10px] text-red-600 sm:text-[9px]">
                            <XCircle className="h-2.5 w-2.5" />Cancel
                        </span>
                    </div>
                    <p className="mt-2 truncate text-[10px] text-text-primary sm:text-[9px]">Searched for: lipid nanoparticle OR lnp, mrna OR messenger rna</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                        <Tag tone="blue">US publications only</Tag>
                        <Tag>Last 10 years</Tag>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <motion.div
                            className="h-full rounded-full bg-primary"
                            initial={{ width: '0%' }}
                            animate={{ width: beat.width }}
                            transition={{ duration: 0.6, ease: EASE }}
                        />
                    </div>
                    <p className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-text-primary [font-family:var(--font-dashboard-mono)] sm:text-[9px]">
                        <Clock3 className="h-3 w-3 text-primary" />
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span key={beat.elapsed} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.2 }}>
                                {beat.elapsed}
                            </motion.span>
                        </AnimatePresence>
                        <span className="font-normal text-slate-500">elapsed</span>
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 rounded border border-card-border bg-white px-2 py-1 text-[10px] text-slate-500 sm:text-[9px]">
                        <Lightbulb className="h-3 w-3 shrink-0 text-amber-500" />
                        You can keep working while it runs. The results stay available for a day.
                    </p>
                </div>
                {[0, 1].map(i => (
                    <div key={i} className="animate-pulse rounded-md border border-card-border p-2.5">
                        <div className="h-2 w-1/3 rounded bg-slate-200" />
                        <div className="mt-2 h-1.5 w-2/3 rounded bg-slate-100" />
                        <div className="mt-1.5 h-6 w-full rounded bg-slate-100" />
                    </div>
                ))}
            </div>
        </>
    );
}

/* step 0: matches land; 1: Read is picked on the first. */
function MatchesStage({ step }: { step: number }) {
    return (
        <>
            <StageHeader title={<><span className="sm:hidden">Full-text results</span><span className="hidden sm:inline">Full-text results (US descriptions)</span></>}>
                <Tag tone="green">Top 200 of 15,305 families</Tag>
            </StageHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden p-2 sm:gap-2 sm:p-2.5">
                {MATCHES.map((match, i) => (
                    <motion.div
                        key={match.number}
                        className="rounded-md border border-card-border p-2 sm:p-2.5"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.22, ease: EASE }}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1">
                                <span className="truncate text-[10px] font-bold text-primary [font-family:var(--font-dashboard-mono)]">{match.number}</span>
                                <Tag tone="blue">US</Tag>
                                <span className="hidden sm:inline-flex"><Tag tone={match.status === 'Granted' ? 'green' : 'gold'}>{match.status}</Tag></span>
                            </div>
                            <span className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] transition-all duration-300 sm:text-[9px] ${i === 0 && step >= 1 ? 'border-primary bg-primary/10 font-semibold text-primary ring-2 ring-primary/25' : 'border-card-border text-slate-600'}`}>
                                <BookOpen className="h-2.5 w-2.5" />Read
                            </span>
                        </div>
                        <p className="mt-1 truncate text-[10px] font-semibold text-text-primary">{match.title}</p>
                        <p className="hidden truncate text-[10px] text-slate-500 sm:block sm:text-[9px]">{match.applicant}</p>
                        <div className="mt-1.5 rounded border border-card-border bg-slate-50 px-2 py-1.5">
                            <p className="flex items-center gap-1 text-[10px] text-slate-500 sm:text-[8px]">
                                <FileText className="h-2.5 w-2.5" />Matched in the description of {match.number}
                            </p>
                            <p className={`mt-0.5 text-[10px] leading-snug text-slate-700 sm:text-[9px] ${i === 0 ? '' : 'line-clamp-1 sm:line-clamp-none'}`}>
                                <PassageText passage={match.passage} />
                            </p>
                            <p className="mt-1 hidden gap-2 text-[10px] text-slate-500 [font-family:var(--font-dashboard-mono)] sm:flex sm:text-[8px]">
                                <span>{match.hits[0]}</span>
                                <span>{match.hits[1]}</span>
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </>
    );
}

/* step 0: the description opens at the top; 1: it moves to the matched
   passage, which takes a ring. */
function ReadStage({ step }: { step: number }) {
    const atMatch = step >= 1;
    const match = MATCHES[0];
    return (
        <>
            <div className="shrink-0 border-b border-card-border px-2.5 pt-2 sm:px-3">
                <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[10px] font-bold text-text-primary [font-family:var(--font-dashboard-mono)] sm:text-[11px]">{match.number}</p>
                    <span className="hidden shrink-0 sm:inline-flex"><Tag tone="blue">Save as Prior Art</Tag></span>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-text-primary sm:text-[10px]">{match.title}</p>
                <div className="mt-1.5 flex gap-3 text-[10px] sm:text-[9px]">
                    {['Overview', 'Claims', 'Description', 'Citations', 'Compounds'].map(tab => (
                        <span
                            key={tab}
                            className={`border-b-2 pb-1 ${tab === 'Description' ? 'border-primary font-semibold text-primary' : 'border-transparent text-slate-500'} ${tab === 'Citations' || tab === 'Compounds' ? 'hidden sm:inline' : ''}`}
                        >
                            {tab}
                        </span>
                    ))}
                </div>
            </div>
            <div className="shrink-0 border-b border-card-border bg-slate-50 px-2.5 py-1.5 sm:px-3">
                <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 sm:text-[8px]">
                    <span className="truncate">Tables, chemical structures and drawings are not shown here.</span>
                    <span className="hidden shrink-0 items-center gap-1 text-primary sm:inline-flex">Espacenet<ExternalLink className="h-2.5 w-2.5" /></span>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-text-primary sm:text-[9px]">
                    In this description: lnp 111 times · mrna 265 times · messenger rna once
                </p>
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden">
                <motion.div
                    className="space-y-2 px-2.5 py-2 text-[10px] leading-relaxed text-slate-700 sm:px-3 sm:text-[9px]"
                    initial={false}
                    animate={{ y: atMatch ? '-30%' : '0%' }}
                    transition={{ duration: 0.8, ease: EASE }}
                >
                    <DescriptionSection heading="Field">
                        The disclosure relates to compositions for delivering nucleic acids into cells, and in particular to ionizable lipid compositions that carry <Hit>mRNA</Hit>.
                    </DescriptionSection>
                    <DescriptionSection heading="Background">
                        Nucleic acid medicines are broken down quickly in the body. A strand given on its own is cleared by nucleases before it reaches the cytoplasm, and its negative charge keeps it from crossing the cell membrane. Viral vectors carry it well but can raise an immune response.
                    </DescriptionSection>
                    <p
                        className={`rounded-r-md border-l-2 px-2 py-1.5 transition-all duration-500 ${atMatch ? 'border-primary bg-primary/5 ring-1 ring-primary/25' : 'border-transparent'}`}
                    >
                        Carrying <Hit>mRNA</Hit> across the cell membrane remains the main obstacle. <Hit>Lipid nanoparticles</Hit> (<Hit>LNPs</Hit>) protect the strand from nucleases and release it after endocytosis, once the ionizable lipid takes on a charge in the endosome.
                        <AnimatePresence initial={false}>
                            {atMatch && (
                                <motion.span
                                    className="mt-1 block"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.3, delay: 0.5 }}
                                >
                                    <Tag tone="blue">Matched passage</Tag>
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </p>
                    <DescriptionSection heading="Summary">
                        Provided are <Hit>LNP</Hit> compositions comprising an ionizable lipid, a helper lipid, cholesterol and a PEG lipid, in which the <Hit>mRNA</Hit> is encapsulated at a ratio that keeps the particle below 100 nm.
                    </DescriptionSection>
                    <DescriptionSection heading="Detailed description">
                        In some embodiments the ionizable lipid has a pKa between 6.0 and 6.8, so that it stays neutral in the blood and becomes charged once inside the endosome.
                    </DescriptionSection>
                    <p>
                        The helper lipid supports the bilayer as the particle forms, and the PEG lipid limits how far particles merge during mixing. Particle size is measured by dynamic light scattering after dialysis.
                    </p>
                    <DescriptionSection heading="Examples">
                        Example 1 describes the preparation of <Hit>LNPs</Hit> by rapid mixing of an ethanol lipid phase with an aqueous <Hit>mRNA</Hit> phase at pH 4.0, followed by buffer exchange into a neutral storage buffer.
                    </DescriptionSection>
                </motion.div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-t from-white to-transparent" />
            </div>
        </>
    );
}

/* step 0: papers land; 1: the first is saved to the family. */
function PapersStage({ step }: { step: number }) {
    const saved = step >= 1;
    return (
        <>
            <div className="shrink-0 border-b border-card-border px-2.5 py-2 sm:px-3">
                <div className="flex items-center gap-1.5">
                    <div className="flex min-w-0 flex-1 items-center rounded-md border border-card-border px-2 py-1">
                        <span className="truncate text-[10px] text-text-primary sm:text-[9px]">lipid nanoparticle mRNA delivery</span>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-semibold text-white sm:text-[9px]">
                        <Search className="h-3 w-3" />Search
                    </span>
                </div>
                <p className="mt-1 hidden truncate text-[10px] text-slate-500 sm:block sm:text-[8px]">
                    Titles and authors of journal articles, preprints and other works; abstracts too if you choose. A DOI or PubMed id goes straight to the paper.
                </p>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden p-2 sm:gap-2 sm:p-2.5">
                <p className="text-[10px] text-slate-500 sm:text-[8px]">586 papers · OpenAlex data</p>
                {PAPERS.map((paper, i) => {
                    const isSaved = i === 0 && saved;
                    return (
                        <motion.div
                            key={paper.doi}
                            className="rounded-md border border-card-border p-2 sm:p-2.5"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: i * 0.22, ease: EASE }}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1">
                                        <Tag>{paper.type}</Tag>
                                        <Tag tone="green">Open access</Tag>
                                    </div>
                                    <p className="mt-1 truncate text-[10px] font-semibold text-primary">{paper.title}</p>
                                    <p className="truncate text-[10px] text-slate-500 sm:text-[9px]">{paper.authors}</p>
                                    <p className="hidden truncate text-[10px] text-slate-500 sm:block sm:text-[9px]">{paper.source}</p>
                                </div>
                                <AnimatePresence mode="popLayout" initial={false}>
                                    <motion.span
                                        key={isSaved ? 'saved' : 'save'}
                                        className="shrink-0"
                                        initial={{ opacity: 0, scale: 0.92 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        {isSaved ? (
                                            <Tag tone="green"><Check className="mr-0.5 h-2.5 w-2.5" />Saved to family</Tag>
                                        ) : (
                                            <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] sm:text-[9px] ${i === 0 ? 'border-primary text-primary ring-2 ring-primary/20' : 'border-card-border text-slate-600'}`}>
                                                <Plus className="h-2.5 w-2.5" />Save to family
                                            </span>
                                        )}
                                    </motion.span>
                                </AnimatePresence>
                            </div>
                            <p className="mt-1 hidden flex-wrap items-center gap-x-2 text-[10px] sm:flex sm:text-[8px]">
                                <span className="text-primary [font-family:var(--font-dashboard-mono)]">DOI {paper.doi}</span>
                                <span className="text-primary">Free copy</span>
                                <span className="text-primary">OpenAlex</span>
                                <span className="text-slate-500">Cited by {paper.cited}</span>
                                <span className="text-slate-500">Matched in the title</span>
                            </p>
                            {isSaved && (
                                <motion.p
                                    className="mt-1 text-[10px] text-slate-600 sm:text-[9px]"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.3, delay: 0.2 }}
                                >
                                    Saved as non-patent prior art, with the audit trail entry.
                                </motion.p>
                            )}
                        </motion.div>
                    );
                })}
            </div>
        </>
    );
}

/* ── Shared ── */

function DescriptionSection({ heading, children }: { heading: string; children: ReactNode }) {
    return (
        <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-text-primary sm:text-[8px]">{heading}</p>
            <p className="mt-0.5">{children}</p>
        </div>
    );
}

function Hit({ children }: { children: ReactNode }) {
    return <mark className="rounded-sm bg-primary/10 px-0.5 text-primary">{children}</mark>;
}

function PassageText({ passage }: { passage: Passage }) {
    return (
        <>
            {passage.map((part, i) => (part.hit ? <Hit key={i}>{part.text}</Hit> : <span key={i}>{part.text}</span>))}
        </>
    );
}

function Switch({ on, label, emphasis = false }: { on: boolean; label: string; emphasis?: boolean }) {
    return (
        <span className="inline-flex items-center gap-1 text-[10px] text-text-primary sm:text-[9px]">
            <span className={`relative inline-flex h-3 w-5.5 shrink-0 items-center rounded-full transition-colors duration-300 ${on ? 'bg-primary' : 'bg-slate-300'} ${emphasis ? 'ring-2 ring-primary/25' : ''}`}>
                <span className={`absolute h-2.5 w-2.5 rounded-full bg-white shadow-sm transition-transform duration-300 ${on ? 'translate-x-2.75' : 'translate-x-0.5'}`} />
            </span>
            {label}
        </span>
    );
}

type TagTone = 'default' | 'green' | 'gold' | 'blue';

const TAG_TONES: Record<TagTone, string> = {
    default: 'border-slate-200 bg-slate-50 text-slate-600',
    green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    gold: 'border-amber-200 bg-amber-50 text-amber-700',
    blue: 'border-blue-200 bg-blue-50 text-blue-600',
};

function Tag({ children, tone = 'default' }: { children: ReactNode; tone?: TagTone }) {
    return <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded border px-1.5 py-px text-[10px] leading-4 sm:text-[9px] ${TAG_TONES[tone]}`}>{children}</span>;
}
