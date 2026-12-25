'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
    Globe2,
    FileText,
    Search,
    PenLine,
    Scale,
    Check,
    CalendarCheck,
    AlertTriangle,
    Clock,
    Signature,
    FileSpreadsheet,
    Mail,
    type LucideIcon,
} from 'lucide-react';
import { AnimatedDashboard } from '@/components/ui/AnimatedDashboard';
import { FigureFrame } from '@/components/ui/FigureFrame';

/*
   Hero product figure: one product window on a drafting-paper frame (dotted
   ground, ruled border), the frame the homepage mockup used for its figures.

   The window has two screens. The portfolio dashboard is the animated
   replica that used to sit below the hero; the family record is one patent
   family drawn at reading size, carrying the four parts of the platform at
   once (the family tree and its deadlines, saved references, a draft in
   review, an office action with its signed analysis). The two buttons in the
   title bar switch between them, and nothing rotates on its own.

   Live popups hang over the frame's edges on large screens: square cards
   drawn at random from a pool of things the app tells a patent team
   (a calculated deadline, an office action, a draft in review, a signed
   change). Two at most, each in a free corner for a few seconds, the same
   idea as the notification cards on the hub animation that now lives on
   /compare/. Where the page has room beside the frame they sit outside it,
   at any of its four corners; on narrower screens they hang off the two
   bottom corners, so none covers the figures or the notifications. They run
   only while the figure is on screen, and under prefers-reduced-motion two
   of them stay put instead.

   Everything inside the window and the popups is sample data and decorative
   (aria-hidden). The switch is the only part a screen reader meets.
*/

type View = 'dashboard' | 'family';

const VIEWS: { id: View; label: string; path: string }[] = [
    { id: 'dashboard', label: 'Dashboard', path: 'dashboard' },
    { id: 'family', label: 'Family record', path: 'families/DEMO-SGLT-002' },
];

const TABS = [
    { label: 'Overview', active: true },
    { label: 'Filings', count: 5 },
    { label: 'Deadlines', count: 3 },
    { label: 'Prior art', count: 4 },
    { label: 'Drafts', count: 2 },
    { label: 'Office actions', count: 1 },
    { label: 'Audit', count: 38 },
];

type Tone = 'warn' | 'neutral' | 'ok';

interface Filing {
    code: string;
    kind: string;
    number: string;
    detail?: string;
    status?: string;
    tone?: Tone;
}

const ROOT_FILINGS: Filing[] = [
    { code: 'US', kind: 'Provisional', number: '63/482,1XX', detail: 'Filed 14 Mar 2024' },
    { code: 'WO', kind: 'PCT', number: 'PCT/US2025/0XXXXX', detail: 'Filed 13 Mar 2025' },
];

const NATIONAL_FILINGS: Filing[] = [
    { code: 'US', kind: 'National phase', number: '18/567,8XX', status: 'Office action', tone: 'warn' },
    { code: 'EP', kind: 'Regional phase', number: 'EP25801XX.1', status: 'Pending', tone: 'neutral' },
    { code: 'JP', kind: 'National phase', number: 'JP2026-56XXXX', status: 'Pending', tone: 'neutral' },
];

/* The same record seen from the other three parts of the platform. */
const LINKED_WORK = [
    { Icon: Search, label: 'Prior art', value: '4 saved references', note: 'Ranked, with attorney notes' },
    { Icon: PenLine, label: 'Draft', value: 'Version 3', note: 'In attorney review' },
    { Icon: Scale, label: 'Office action', value: 'Non-final, US', note: 'Analysis signed' },
];

const DEADLINES: { office: string; task: string; due: string; status: string; tone: Tone }[] = [
    { office: 'US', task: 'Reply to non-final office action', due: '02 Feb 2027', status: 'Response due', tone: 'warn' },
    { office: 'EP', task: 'Renewal fee, year 3', due: '31 Mar 2027', status: 'Fee due', tone: 'ok' },
    { office: 'JP', task: 'Request for examination', due: '13 Mar 2028', status: 'Upcoming', tone: 'ok' },
];

const CHIP: Record<Tone, string> = {
    warn: 'bg-amber-50 text-compliance-ink ring-compliance/25',
    neutral: 'bg-slate-100 text-text-secondary ring-slate-200',
    ok: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

const EDGE: Record<Tone, string> = {
    warn: 'border-l-compliance',
    neutral: 'border-l-slate-300',
    ok: 'border-l-success',
};

function Chip({ tone, children }: { tone: Tone; children: React.ReactNode }) {
    return (
        <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none ring-1 ring-inset ${CHIP[tone]}`}>
            {children}
        </span>
    );
}

function OfficeCode({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex h-4.5 min-w-6 items-center justify-center rounded-[4px] bg-navy px-1 text-[10px] font-semibold leading-none text-white [font-family:var(--font-dashboard-mono)]">
            {children}
        </span>
    );
}

function FilingCard({ filing }: { filing: Filing }) {
    return (
        <div className="min-w-0 rounded-lg border border-card-border bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2">
                <OfficeCode>{filing.code}</OfficeCode>
                <span className="truncate text-[13px] font-semibold text-text-primary">{filing.kind}</span>
            </div>
            <p className="mt-1.5 truncate text-[11.5px] text-text-secondary [font-family:var(--font-dashboard-mono)]">
                {filing.number}
            </p>
            {filing.detail && <p className="mt-1 text-[11.5px] text-text-muted">{filing.detail}</p>}
            {filing.status && filing.tone && (
                <div className="mt-2">
                    <Chip tone={filing.tone}>{filing.status}</Chip>
                </div>
            )}
        </div>
    );
}

/* ── Live popups ── */

type PopupTone = 'primary' | 'ok' | 'warn' | 'alert';

interface Popup {
    tone: PopupTone;
    Icon: LucideIcon;
    label: string;
    title: string;
    /** A reference or a count, set in the mono face. */
    value: string;
    note: string;
}

const POPUP_POOL: Popup[] = [
    { tone: 'ok', Icon: CalendarCheck, label: 'Deadline calculated', title: 'National phase entry', value: 'Priority date + 30 months', note: 'The rule it came from is shown beside the date.' },
    { tone: 'primary', Icon: PenLine, label: 'AI draft, version 3', title: 'In attorney review', value: 'DEMO-SGLT-002', note: 'A starting point. Nothing is exported without sign-off.' },
    { tone: 'alert', Icon: AlertTriangle, label: 'Office action received', title: 'US non-final rejection', value: '18/567,8XX', note: 'Each rejection is mapped to its claims and cited passages.' },
    { tone: 'warn', Icon: Clock, label: 'Annuity fee upcoming', title: 'EP renewal fee, year 3', value: 'Due in 45 days', note: 'Tracked with its grace period, in your reporting currency.' },
    { tone: 'primary', Icon: Search, label: 'Prior art saved', title: '4 references on the family', value: 'DEMO-SGLT-002', note: 'Ranked for relevance, with attorney notes.' },
    { tone: 'warn', Icon: Signature, label: 'Electronic signature', title: 'Status change approved', value: 'Re-authenticated', note: 'The reason for change is recorded in the audit trail.' },
    { tone: 'ok', Icon: FileSpreadsheet, label: 'Import reviewed', title: '297 of 312 rows ready', value: 'docket-export.xlsx', note: 'Nothing is written until you confirm.' },
    { tone: 'primary', Icon: Globe2, label: 'Family linked', title: 'PCT to US, EP and JP', value: 'PCT/US2025/0XXXXX', note: 'Each office keeps its own deadlines on one record.' },
    { tone: 'alert', Icon: Mail, label: 'Daily digest sent', title: '3 deadlines in the next 30 days', value: 'Sorted by risk', note: 'Each owner gets only the dates that are theirs.' },
    { tone: 'ok', Icon: Check, label: 'Response approved', title: 'Signed by a second attorney', value: 'US 18/567,8XX', note: 'Not the attorney who last revised it.' },
];

const POPUP_TONE: Record<PopupTone, string> = {
    primary: 'text-primary',
    ok: 'text-success',
    warn: 'text-compliance-ink',
    alert: 'text-danger',
};

/* Corners of the frame; side keeps two popups from stacking on one edge.
   From POPUP_ROOMY up the page has room beside the frame, so every popup
   moves out to rest on the frame's edge. Below it a top corner would sit on
   the stat cards or the notifications, so those slots are only used when
   roomy and the other two hang off the bottom corners. */
const POPUP_ROOMY = '(min-width: 1700px)';

const POPUP_SLOTS: { side: 'left' | 'right'; position: string; roomyOnly?: boolean }[] = [
    { side: 'left', position: '-left-6 -bottom-12 min-[1700px]:-left-56 min-[1700px]:bottom-12' },
    { side: 'right', position: '-right-6 -bottom-12 min-[1700px]:-right-56 min-[1700px]:bottom-12' },
    { side: 'left', position: '-left-56 top-24', roomyOnly: true },
    { side: 'right', position: '-right-56 top-24', roomyOnly: true },
];

const POPUP_MAX = 2;
const POPUP_LIFE_MS = 5200;
const POPUP_EVERY_MS = 2800;
const POPUP_FIRST_MS = 1400;

interface ActivePopup {
    id: number;
    slot: number;
    item: Popup;
}

const STATIC_POPUPS: ActivePopup[] = [
    { id: -1, slot: 0, item: POPUP_POOL[0] },
    { id: -2, slot: 1, item: POPUP_POOL[1] },
];

function pick<T>(items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
}

function useLivePopups(run: boolean) {
    const [active, setActive] = useState<ActivePopup[]>([]);
    const activeRef = useRef<ActivePopup[]>([]);
    const idRef = useRef(0);
    const recent = useRef<string[]>([]);

    useEffect(() => {
        if (!run) return;
        const timeouts = new Set<ReturnType<typeof setTimeout>>();
        let interval: ReturnType<typeof setInterval> | null = null;

        const show = (next: ActivePopup[]) => {
            activeRef.current = next;
            setActive(next);
        };

        const tick = () => {
            const shown = activeRef.current;
            if (shown.length >= POPUP_MAX) return;

            /* A free corner, on the other edge from a popup already up. */
            const usedSlots = new Set(shown.map((popup) => popup.slot));
            const usedSides = new Set(shown.map((popup) => POPUP_SLOTS[popup.slot].side));
            const roomy = window.matchMedia(POPUP_ROOMY).matches;
            const freeSlots = POPUP_SLOTS.map((_, index) => index)
                .filter((index) => !usedSlots.has(index) && (roomy || !POPUP_SLOTS[index].roomyOnly));
            const otherEdge = freeSlots.filter((index) => !usedSides.has(POPUP_SLOTS[index].side));
            const slot = pick(otherEdge.length > 0 ? otherEdge : freeSlots);

            /* A message not shown in the last few turns. */
            const fresh = POPUP_POOL.filter((item) => !recent.current.includes(item.label));
            const item = pick(fresh.length > 0 ? fresh : POPUP_POOL);
            recent.current.push(item.label);
            while (recent.current.length > 5) recent.current.shift();

            idRef.current += 1;
            const id = idRef.current;
            show([...shown, { id, slot, item }]);

            const timeout = setTimeout(() => {
                show(activeRef.current.filter((popup) => popup.id !== id));
                timeouts.delete(timeout);
            }, POPUP_LIFE_MS);
            timeouts.add(timeout);
        };

        const start = setTimeout(() => {
            tick();
            interval = setInterval(tick, POPUP_EVERY_MS);
        }, POPUP_FIRST_MS);

        return () => {
            clearTimeout(start);
            if (interval) clearInterval(interval);
            timeouts.forEach((timeout) => clearTimeout(timeout));
            show([]);
        };
    }, [run]);

    return active;
}

function PopupCard({ item }: { item: Popup }) {
    return (
        <div className="w-64 rounded-xl border border-card-border bg-white p-4 text-left shadow-xl shadow-navy/20 [font-family:var(--font-dashboard)]">
            <p className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] ${POPUP_TONE[item.tone]}`}>
                <item.Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                {item.label}
            </p>
            <p className="mt-2 text-sm font-semibold leading-snug text-text-primary">{item.title}</p>
            <p className="mt-0.5 text-[13px] text-text-secondary [font-family:var(--font-dashboard-mono)]">{item.value}</p>
            <p className="mt-2.5 border-t border-dashed border-card-border pt-2.5 text-xs leading-relaxed text-text-secondary">
                {item.note}
            </p>
        </div>
    );
}

function LivePopups({ run, still }: { run: boolean; still: boolean }) {
    const live = useLivePopups(run);
    const popups = still ? STATIC_POPUPS : live;

    return (
        <div aria-hidden="true" className="pointer-events-none hidden select-none lg:block">
            <AnimatePresence>
                {popups.map((popup) => (
                    <motion.div
                        key={popup.id}
                        className={`absolute z-10 ${POPUP_SLOTS[popup.slot].position}`}
                        initial={still ? false : { opacity: 0, scale: 0.92, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 6 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <PopupCard item={popup.item} />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}

function PanelLabel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <p className={`text-[10.5px] font-semibold uppercase tracking-[0.08em] text-text-muted ${className}`}>
            {children}
        </p>
    );
}

function FamilyRecord() {
    return (
        <div className="grid xl:grid-cols-[minmax(0,1fr)_292px]">
                {/* The family record */}
                <div className="min-w-0 px-4 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-7">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11.5px] tracking-[0.04em] text-text-muted [font-family:var(--font-dashboard-mono)]">
                                DEMO-SGLT-002
                            </p>
                            <p className="mt-1 text-lg font-semibold leading-snug tracking-tight text-text-primary sm:text-xl">
                                Crystalline form of an SGLT2 inhibitor
                            </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11.5px] font-semibold leading-none text-emerald-700 ring-1 ring-inset ring-emerald-200">
                            <Check className="h-3 w-3" strokeWidth={3} />
                            Active family
                        </span>
                    </div>

                    <div className="mt-4 hidden gap-5 border-b border-card-border text-[13px] text-text-muted sm:flex">
                        {TABS.map((tab) => (
                            <span
                                key={tab.label}
                                className={`-mb-px whitespace-nowrap border-b-2 pb-2.5 ${tab.active ? 'border-primary font-semibold text-primary-dark' : 'border-transparent'} ${tab.label === 'Audit' || tab.label === 'Office actions' ? 'hidden xl:inline' : ''}`}
                            >
                                {tab.label}
                                {tab.count !== undefined && <span className="ml-1.5 text-text-muted/80">{tab.count}</span>}
                            </span>
                        ))}
                    </div>

                    <PanelLabel className="mt-5">Family tree</PanelLabel>
                    <div className="mt-2.5">
                        {/* Provisional to PCT, joined by a short connector */}
                        <div className="relative grid grid-cols-2 gap-4 sm:gap-6">
                            {ROOT_FILINGS.map((filing) => (
                                <FilingCard key={filing.kind} filing={filing} />
                            ))}
                            <span className="absolute top-1/2 left-1/2 h-px w-4 -translate-x-1/2 bg-tree-line sm:w-6" />
                        </div>
                        {/* The PCT filing branches into the national phase */}
                        <div className="relative hidden h-6 sm:block">
                            <span className="absolute top-0 left-3/4 h-3 w-px bg-tree-line" />
                            <span className="absolute top-3 right-[16.666%] left-[16.666%] h-px bg-tree-line" />
                            <span className="absolute top-3 left-[16.666%] h-3 w-px bg-tree-line" />
                            <span className="absolute top-3 left-1/2 h-3 w-px bg-tree-line" />
                            <span className="absolute top-3 right-[16.666%] h-3 w-px bg-tree-line" />
                        </div>
                        <div className="mt-4 grid grid-cols-1 gap-2 sm:mt-0 sm:grid-cols-3 sm:gap-3">
                            {NATIONAL_FILINGS.map((filing) => (
                                <FilingCard key={filing.number} filing={filing} />
                            ))}
                        </div>
                    </div>

                    <PanelLabel className="mt-6 hidden sm:block">On the same record</PanelLabel>
                    <div className="mt-2.5 hidden grid-cols-3 divide-x divide-card-border rounded-lg border border-card-border bg-page-bg-alt/60 sm:grid">
                        {LINKED_WORK.map(({ Icon, label, value, note }) => (
                            <div key={label} className="min-w-0 px-3 py-3">
                                <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-text-muted">
                                    <Icon className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={2} />
                                    {label}
                                </p>
                                <p className="mt-1.5 truncate text-[13px] font-semibold text-text-primary">{value}</p>
                                <p className="mt-0.5 truncate text-[11.5px] text-text-secondary">{note}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Deadlines and the latest audited change */}
                <div className="hidden border-l border-card-border bg-page-bg-alt/40 px-4 py-5 xl:block">
                    <PanelLabel>Next deadlines</PanelLabel>
                    <ul className="mt-2.5 space-y-2">
                        {DEADLINES.map((deadline) => (
                            <li
                                key={deadline.task}
                                className={`rounded-lg border border-l-[3px] border-card-border bg-white px-3 py-2.5 ${EDGE[deadline.tone]}`}
                            >
                                <p className="text-[12.5px] font-medium leading-snug text-text-primary">
                                    <span className="font-semibold">{deadline.office}</span> · {deadline.task}
                                </p>
                                <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="text-[12px] text-text-secondary [font-family:var(--font-dashboard-mono)]">
                                        {deadline.due}
                                    </span>
                                    <Chip tone={deadline.tone}>{deadline.status}</Chip>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <PanelLabel className="mt-5">Latest change</PanelLabel>
                    <div className="mt-2.5 rounded-lg border border-card-border bg-white px-3 py-2.5">
                        <p className="text-[12.5px] font-medium leading-snug text-text-primary">
                            Status: Filed to Under examination
                        </p>
                        <p className="mt-1.5 text-[11.5px] leading-relaxed text-text-secondary">
                            J. Patel · 03 Nov 2026
                            <br />
                            Reason: office action received
                        </p>
                        <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-compliance-ink">
                            <FileText className="h-3 w-3" strokeWidth={2.2} />
                            Recorded in the audit trail
                        </p>
                    </div>
                </div>
        </div>
    );
}

export function HeroProductFigure() {
    const [view, setView] = useState<View>('dashboard');
    const current = VIEWS.find((item) => item.id === view) ?? VIEWS[0];
    const frameRef = useRef<HTMLDivElement>(null);
    const inView = useInView(frameRef, { margin: '-80px 0px' });
    const reduce = Boolean(useReducedMotion());
    /* The still popups are a client-only branch, so they wait for mount and
       the server markup and the first client render stay identical. */
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    return (
        <div ref={frameRef} className="relative">
        <LivePopups run={inView && !reduce} still={mounted && reduce} />
        <FigureFrame wave className="p-3 sm:p-6 lg:p-8">
            <div className="overflow-hidden rounded-[10px] border border-slate-300 bg-white text-left shadow-[0_22px_48px_-18px_rgba(15,27,45,0.28)] [font-family:var(--font-dashboard)]">
                {/* Title bar: the address follows the screen, and the switch
                    is the one real control in the figure. */}
                <div className="flex items-center gap-3 border-b border-card-border bg-page-bg-alt px-3 py-2 sm:px-4">
                    <span aria-hidden="true" className="hidden shrink-0 gap-1.5 sm:flex">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    </span>
                    <span
                        aria-hidden="true"
                        className="hidden min-w-0 flex-1 truncate rounded-md border border-card-border bg-white px-3 py-1 text-[11.5px] text-text-muted sm:block [font-family:var(--font-dashboard-mono)]"
                    >
                        app.designyourinvention.com/{current.path}
                    </span>
                    <div
                        role="group"
                        aria-label="Product screen shown"
                        className="flex flex-1 rounded-md border border-card-border bg-white p-0.5 sm:flex-none"
                    >
                        {VIEWS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                aria-pressed={item.id === view}
                                onClick={() => setView(item.id)}
                                className={`flex-1 cursor-pointer whitespace-nowrap rounded-[5px] px-3 py-1.5 text-xs font-semibold leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 sm:flex-none ${item.id === view ? 'bg-primary text-white' : 'text-text-secondary hover:text-primary'}`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div aria-hidden="true" className="select-none">
                    {/* The family record sets the height of this cell on every
                        screen size, shown or not, so switching never moves the
                        page. The dashboard fills the same box and clips, as it
                        does in its own frame. */}
                    <div className="relative grid min-w-0 md:min-h-120 xl:min-h-128">
                        <div className={`grid ${view === 'family' ? '' : 'invisible'}`}>
                            <FamilyRecord />
                        </div>
                        {view === 'dashboard' && (
                            <div className="absolute inset-0">
                                <AnimatedDashboard embedded />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </FigureFrame>
        </div>
    );
}
