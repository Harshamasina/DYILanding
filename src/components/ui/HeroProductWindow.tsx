'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
    Globe2,
    Search,
    PenLine,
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
   replica that used to sit below the hero; the family tree is a replica of
   the app's Family Tree page, one invention from its provisional to its
   national filings (AnimatedFamilyTree). The two buttons in the title bar
   switch between them, and nothing rotates on its own.

   Live popups hang over the frame's edges on large screens: square cards
   drawn at random from a pool of things the app tells a patent team
   (a calculated deadline, an office action, a draft in review, a signed
   change). Two at most, each in a free corner for a few seconds, the same
   idea as the notification cards on the hub animation that now lives on
   /compare/. Where the page has room beside the frame they sit outside it,
   at any of its four corners; on narrower screens they hang off the two
   bottom corners, so none covers the figures or the notifications. They run
   only while the figure is on screen and the dashboard is showing (they would
   cover the bottom row of the family tree), and under prefers-reduced-motion two
   of them stay put instead.

   Everything inside the window and the popups is sample data and decorative
   (aria-hidden). The switch is the only part a screen reader meets.
*/

/* The family tree only shows after a click, so its code stays out of the
   first load. Pointing at or focusing its button fetches it early.
   Both go through one import, so the early fetch is the same file the click
   uses. */
const loadFamilyTree = () => import('@/components/ui/AnimatedFamilyTree').then((module) => module.AnimatedFamilyTree);
const preloadFamilyTree = () => {
    void loadFamilyTree().catch(() => undefined);
};
const AnimatedFamilyTree = dynamic(loadFamilyTree, { ssr: false });

type View = 'dashboard' | 'tree';

const VIEWS: { id: View; label: string; path: string }[] = [
    { id: 'dashboard', label: 'Dashboard', path: 'dashboard' },
    { id: 'tree', label: 'Family tree', path: 'families/DEMO-SGLT-002/tree' },
];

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
    ok: 'text-emerald-700', /* 5.5:1 on white; success is 3.8:1 */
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

const subscribeNever = () => () => {};

export function HeroProductFigure() {
    const [view, setView] = useState<View>('dashboard');
    const current = VIEWS.find((item) => item.id === view) ?? VIEWS[0];
    const frameRef = useRef<HTMLDivElement>(null);
    const inView = useInView(frameRef, { margin: '-80px 0px' });
    const reduce = Boolean(useReducedMotion());
    /* The still popups are a client-only branch, so they wait for mount and
       the server markup and the first client render stay identical. */
    const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
    /* The first screen is in the server markup and must not fade in; only a
       screen the visitor switches to does. */
    const [switched, setSwitched] = useState(false);
    const popups = view === 'dashboard';

    return (
        <div ref={frameRef} className="relative">
        <LivePopups run={popups && inView && !reduce} still={popups && mounted && reduce} />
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
                        className="relative grid flex-1 grid-cols-2 rounded-md border border-card-border bg-white p-0.5 sm:flex-none"
                    >
                        <span
                            aria-hidden="true"
                            className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-[5px] bg-primary transition-[translate] duration-300 ease-out motion-reduce:transition-none ${view === 'dashboard' ? '' : 'translate-x-full'}`}
                        />
                        {VIEWS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                aria-pressed={item.id === view}
                                onPointerEnter={item.id === 'tree' ? preloadFamilyTree : undefined}
                                onFocus={item.id === 'tree' ? preloadFamilyTree : undefined}
                                onClick={() => {
                                    if (item.id === view) return;
                                    setSwitched(true);
                                    setView(item.id);
                                }}
                                className={`relative flex-1 cursor-pointer whitespace-nowrap rounded-[5px] px-3 py-1.5 text-xs font-semibold leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 sm:flex-none ${item.id === view ? 'text-white' : 'text-text-secondary hover:text-primary'}`}
                            >
                                <span className="relative">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div aria-hidden="true" className="select-none">
                    {/* One fixed height for both screens, so switching never
                        moves the page. The dashboard fills it and clips, as it
                        does in its own frame. */}
                    <div className="relative h-140 overflow-hidden sm:h-133.5">
                        <motion.div
                            key={view}
                            className="absolute inset-0"
                            initial={switched && !reduce ? { opacity: 0, y: 10 } : false}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {view === 'dashboard' ? <AnimatedDashboard embedded /> : <AnimatedFamilyTree />}
                        </motion.div>
                    </div>
                </div>
            </div>
        </FigureFrame>
        </div>
    );
}
