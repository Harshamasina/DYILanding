'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FileText, FolderOpen, Maximize2, Minus, PenLine, Plus, Scale, Search, type LucideIcon } from 'lucide-react';

/*
   The hero window's family tree screen: a replica of the app's Family Tree
   page (DYIFrontend, pages/families/tree) with the same cards, entity
   colours and rounded connectors. The app's canvas is dotted; this one is
   plain, because the hero frame around the window already has a dot grid and
   two of them clash.

   It plays once when it mounts: each connector draws and its card arrives,
   from the family down to the national filings; then the US office action
   lands, the US case changes status and its details open in the side panel.
   After that it holds. Pointing at any card lights the line back to the
   family and shows that record in the panel. Under prefers-reduced-motion
   the finished tree is shown at once.

   From sm up the tree is three columns by three rows; on phones it is an
   indented list. Connectors are measured from the cards, so both layouts use
   the same drawing code. Dates are worked out from today, so the sample never
   goes stale; that is safe because this only ever mounts in the browser,
   after a click. All of it is sample data and decorative.
*/

const EASE = [0.22, 1, 0.36, 1] as const;
const WIDE = '(min-width: 640px)';

type NodeId = 'family' | 'prv' | 'pct' | 'us' | 'ep' | 'jp' | 'oa' | 'af';
type Kind = 'family' | 'prv' | 'pct' | 'npe' | 'oa' | 'af';
type Tone = 'ok' | 'info' | 'warn' | 'neutral';

/* Entity colours from the app's tree tokens; the fills are its tints
   flattened on white, so connectors never show through a card. */
const KIND: Record<Kind, { label: string; stroke: string; card: string; text: string }> = {
    family: { label: 'Family', stroke: '#4f46e5', card: 'border-l-[#4f46e5] bg-[#edecfc]', text: 'text-primary-dark' },
    prv: { label: 'Provisional', stroke: '#2563eb', card: 'border-l-[#2563eb] bg-[#eef3fd]', text: 'text-[#1d4ed8]' },
    pct: { label: 'PCT filing', stroke: '#7c3aed', card: 'border-l-[#7c3aed] bg-[#f4effd]', text: 'text-[#6d28d9]' },
    npe: { label: 'NPE case', stroke: '#059669', card: 'border-l-[#059669] bg-[#e6f4ef]', text: 'text-[#047857]' },
    oa: { label: 'Office action', stroke: '#d97706', card: 'border-l-[#d97706] bg-[#fbf1e4]', text: 'text-[#92400e]' },
    af: { label: 'Annuity fee', stroke: '#0d9488', card: 'border-l-[#0d9488] bg-[#e7f4f3]', text: 'text-[#0f766e]' },
};

const TAG: Record<Tone, string> = {
    ok: 'border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]',
    info: 'border-[#c7d2fe] bg-[#eef2ff] text-[#4338ca]',
    warn: 'border-[#fde68a] bg-[#fffbeb] text-[#b45309]',
    neutral: 'border-slate-200 bg-white text-text-secondary',
};

interface TreeNode {
    id: NodeId;
    parent?: NodeId;
    kind: Kind;
    title: string;
    status: string;
    tone: Tone;
    meta: [label: string, value: string][];
    /** Seconds from mount to the card's arrival. */
    at: number;
    /** Grid cell from sm up; order and indent on phones. */
    place: string;
    panel: {
        next: { task: string; when: string; left: string; used: number };
        work: { Icon: LucideIcon; label: string; note: string };
        change: { what: string; when: string; why: string };
    };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDay(date: Date): string {
    return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** The 14th of the month `offset` months from now. */
function monthsFromNow(offset: number): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + offset, 14);
}

function daysFromNow(offset: number): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
}

function daysUntil(date: Date): string {
    return `${Math.round((date.getTime() - daysFromNow(0).getTime()) / 86_400_000)} days left`;
}

/* One consistent timeline: the PCT claims priority 12 months after the
   provisional, national phase follows at about 30 months, and the fourth-year
   EP renewal and the JP examination request (3 years) count from the PCT. */
function buildNodes(): TreeNode[] {
    const priority = monthsFromNow(-46);
    const pctFiled = monthsFromNow(-34);
    const usFiled = monthsFromNow(-17);
    const epFiled = monthsFromNow(-16);
    const oaIssued = daysFromNow(-52);
    const oaDue = daysFromNow(38);
    const renewal = new Date(pctFiled.getFullYear() + 3, pctFiled.getMonth() + 1, 0);
    const examination = monthsFromNow(2);
    const pctYear = pctFiled.getFullYear();

    const response = { task: 'Reply to non-final office action', when: formatDay(oaDue), left: '38 days left', used: 52 / 90 };
    const renewalDue = { task: 'EP renewal fee, year 4', when: formatDay(renewal), left: daysUntil(renewal), used: 0.8 };

    return [
        {
            id: 'family', kind: 'family', title: 'DEMO-SGLT-002', status: 'Active', tone: 'ok', at: 0.15,
            meta: [['Priority', formatDay(priority)], ['Jurisdiction', 'US'], ['Inventors', '3']],
            place: 'hidden sm:block sm:order-1',
            panel: {
                next: response,
                work: { Icon: Search, label: '4 saved references', note: 'Ranked, with attorney notes' },
                change: { what: 'Reference added to prior art', when: formatDay(daysFromNow(-6)), why: 'cited by the examiner' },
            },
        },
        {
            id: 'prv', parent: 'family', kind: 'prv', title: '63/482,1XX', status: 'Filed', tone: 'info', at: 0.5,
            meta: [['Filed', formatDay(priority)], ['Expiry', formatDay(pctFiled)], ['Office', 'US']],
            place: 'order-1 sm:order-2',
            panel: {
                next: { task: 'Priority claimed by the PCT', when: formatDay(pctFiled), left: 'Met', used: 1 },
                work: { Icon: FileText, label: 'Specification as filed', note: 'Stored on the record' },
                change: { what: 'Status: Draft to Filed', when: formatDay(priority), why: 'filing receipt received' },
            },
        },
        {
            id: 'pct', parent: 'prv', kind: 'pct', title: `PCT/US${pctYear}/0XXXXX`, status: 'Published', tone: 'info', at: 0.85,
            meta: [['Filed', formatDay(pctFiled)], ['Publication', formatDay(monthsFromNow(-28))], ['Office', 'RO/US']],
            place: 'order-2 ml-4 sm:order-3 sm:ml-0',
            panel: {
                next: { task: 'National phase entry, 30 months', when: formatDay(monthsFromNow(-16)), left: 'Met', used: 1 },
                work: { Icon: Search, label: 'Search report', note: 'Linked to prior art' },
                change: { what: 'Three national filings linked', when: formatDay(epFiled), why: 'national phase entered' },
            },
        },
        {
            id: 'us', parent: 'pct', kind: 'npe', title: 'US 18/567,8XX', status: 'Office action', tone: 'warn', at: 1.3,
            meta: [['Filed', formatDay(usFiled)], ['Grant #', 'N/A'], ['Next', formatDay(oaDue)]],
            place: 'order-3 ml-8 sm:order-4 sm:ml-0',
            panel: {
                next: response,
                work: { Icon: PenLine, label: 'Response draft, version 3', note: 'In attorney review' },
                change: { what: 'Status: Pending to Office action', when: formatDay(oaIssued), why: 'office action received' },
            },
        },
        {
            id: 'ep', parent: 'pct', kind: 'npe', title: `EP${String(pctYear).slice(2)}801XX.1`, status: 'Pending', tone: 'neutral', at: 1.42,
            meta: [['Filed', formatDay(epFiled)], ['Grant #', 'N/A'], ['Next', formatDay(renewal)]],
            place: 'order-5 ml-8 sm:order-5 sm:ml-0',
            panel: {
                next: renewalDue,
                work: { Icon: FileText, label: 'Regional phase forms', note: 'Stored on the record' },
                change: { what: 'Renewal fee scheduled', when: formatDay(epFiled), why: 'regional phase entered' },
            },
        },
        {
            id: 'jp', parent: 'pct', kind: 'npe', title: `JP${epFiled.getFullYear()}-56XXXX`, status: 'Pending', tone: 'neutral', at: 1.54,
            meta: [['Filed', formatDay(epFiled)], ['Grant #', 'N/A'], ['Next', formatDay(examination)]],
            place: 'order-7 ml-8 sm:order-6 sm:ml-0',
            panel: {
                next: { task: 'Request for examination', when: formatDay(examination), left: daysUntil(examination), used: 0.94 },
                work: { Icon: FileText, label: 'Japanese translation', note: 'Stored on the record' },
                change: { what: 'Case created from the PCT', when: formatDay(epFiled), why: 'national phase entered' },
            },
        },
        {
            id: 'oa', parent: 'us', kind: 'oa', title: 'Non-final rejection', status: 'Due', tone: 'warn', at: 2.2,
            meta: [['Issued', formatDay(oaIssued)], ['Due', formatDay(oaDue)], ['Analysis', 'Signed']],
            place: 'order-4 ml-12 sm:order-7 sm:ml-0',
            panel: {
                next: response,
                work: { Icon: Scale, label: 'Rejection analysis', note: 'Signed by the attorney' },
                change: { what: 'Office action analysis signed', when: formatDay(daysFromNow(-9)), why: 'review complete' },
            },
        },
        {
            id: 'af', parent: 'ep', kind: 'af', title: 'Renewal, year 4', status: 'Upcoming', tone: 'neutral', at: 2.4,
            meta: [['Due', formatDay(renewal)], ['Grace', '6 months'], ['Currency', 'EUR']],
            place: 'order-6 ml-12 sm:order-8 sm:ml-0',
            panel: {
                next: renewalDue,
                work: { Icon: FileText, label: 'Fee schedule', note: 'Rule shown beside the date' },
                change: { what: 'Reminder set for the owner', when: formatDay(daysFromNow(-3)), why: 'fee window opened' },
            },
        },
    ];
}

const COUNTS: { label: string; tone: string }[] = [
    { label: 'PRV 1', tone: TAG.info },
    { label: 'PCT 1', tone: TAG.info },
    { label: 'NPE 3', tone: TAG.info },
    { label: 'Office Actions 1', tone: TAG.warn },
    { label: 'Annuity Fees 1', tone: 'border-[#99f6e4] bg-[#f0fdfa] text-[#0f766e]' },
];

/* When the office action lands and the side panel opens on the US case. */
const OA_LANDS_MS = 2350;

interface Edge {
    path: string;
    x: number;
    y: number;
}

/** A path through the points with rounded corners (React Flow's smoothstep). */
function roundedPath(points: [number, number][], radius = 8): string {
    let path = `M${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length - 1; i += 1) {
        const [px, py] = points[i - 1];
        const [x, y] = points[i];
        const [nx, ny] = points[i + 1];
        const before = Math.hypot(x - px, y - py);
        const after = Math.hypot(nx - x, ny - y);
        const r = Math.min(radius, before / 2, after / 2);
        if (r < 0.5) continue;
        path += ` L${x - ((x - px) / before) * r} ${y - ((y - py) / before) * r}`;
        path += ` Q${x} ${y} ${x + ((nx - x) / after) * r} ${y + ((ny - y) / after) * r}`;
    }
    const end = points[points.length - 1];
    return `${path} L${end[0]} ${end[1]}`;
}

function measureEdge(from: HTMLElement, to: HTMLElement, wide: boolean): Edge {
    const toMidY = to.offsetTop + to.offsetHeight / 2;

    if (!wide) {
        /* Phone list: down from under the parent, then in to the child. */
        const x = from.offsetLeft + 8;
        return {
            path: roundedPath([[x, from.offsetTop + from.offsetHeight], [x, toMidY], [to.offsetLeft, toMidY]], 5),
            x: to.offsetLeft,
            y: toMidY,
        };
    }
    if (to.offsetTop < from.offsetTop + from.offsetHeight) {
        /* Same row: straight across. */
        const y = from.offsetTop + from.offsetHeight / 2;
        return { path: `M${from.offsetLeft + from.offsetWidth} ${y} L${to.offsetLeft} ${y}`, x: to.offsetLeft, y };
    }
    const fromX = from.offsetLeft + from.offsetWidth / 2;
    const fromY = from.offsetTop + from.offsetHeight;
    const toX = to.offsetLeft + to.offsetWidth / 2;
    const midY = (fromY + to.offsetTop) / 2;
    return {
        path: roundedPath([[fromX, fromY], [fromX, midY], [toX, midY], [toX, to.offsetTop]]),
        x: toX,
        y: to.offsetTop,
    };
}

function Tag({ className, children }: { className: string; children: React.ReactNode }) {
    return (
        <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded border px-1.5 py-0.75 text-[10.5px] font-medium leading-none transition-colors duration-500 ${className}`}>
            {children}
        </span>
    );
}

function PanelLabel({ children }: { children: React.ReactNode }) {
    return <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-text-secondary">{children}</p>;
}

function SidePanel({ node, still }: { node: TreeNode; still: boolean }) {
    const { next, work, change } = node.panel;
    const met = next.used === 1;
    const rise = (delay: number) => ({
        initial: still ? false : { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.3, delay, ease: EASE },
    });

    return (
        <div key={node.id} className="space-y-5">
            <motion.div {...rise(0)}>
                <p className={`text-[10.5px] font-semibold uppercase tracking-[0.08em] ${KIND[node.kind].text}`}>
                    {KIND[node.kind].label}
                </p>
                <p className="mt-1 truncate text-[15px] font-semibold text-text-primary">{node.title}</p>
            </motion.div>

            <motion.div {...rise(0.05)}>
                <PanelLabel>{met ? 'Deadline met' : 'Next deadline'}</PanelLabel>
                <div className="mt-2 rounded-lg border border-card-border bg-white p-3 shadow-[0_2px_8px_rgb(15_23_42/6%)]">
                    <p className="text-[12.5px] font-medium leading-snug text-text-primary">{next.task}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11.5px] text-text-secondary [font-family:var(--font-dashboard-mono)]">{next.when}</span>
                        <Tag className={met ? TAG.ok : TAG.warn}>{next.left}</Tag>
                    </div>
                    <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-slate-100">
                        <motion.div
                            className={`h-full origin-left rounded-full ${met ? 'bg-success' : 'bg-compliance'}`}
                            initial={still ? false : { scaleX: 0 }}
                            animate={{ scaleX: next.used }}
                            transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
                        />
                    </div>
                </div>
            </motion.div>

            <motion.div {...rise(0.1)}>
                <PanelLabel>Linked work</PanelLabel>
                <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-card-border bg-white p-3 shadow-[0_2px_8px_rgb(15_23_42/6%)]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eef2ff] text-primary">
                        <work.Icon className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium text-text-primary">{work.label}</p>
                        <p className="truncate text-[11.5px] text-text-secondary">{work.note}</p>
                    </div>
                </div>
            </motion.div>

            <motion.div {...rise(0.15)}>
                <PanelLabel>Latest change</PanelLabel>
                <div className="mt-2 border-l-2 border-[#c7d2fe] pl-3">
                    <p className="text-[12.5px] font-medium leading-snug text-text-primary">{change.what}</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-text-secondary">
                        J. Patel · {change.when}
                        <br />
                        Reason: {change.why}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-compliance-ink">Recorded in the audit trail</p>
                </div>
            </motion.div>
        </div>
    );
}

export function AnimatedFamilyTree() {
    const still = Boolean(useReducedMotion());
    const [nodes] = useState(buildNodes);
    const [landed, setLanded] = useState(false);
    const [hovered, setHovered] = useState<NodeId | null>(null);
    const [edges, setEdges] = useState<Partial<Record<NodeId, Edge>>>({});
    const canvasRef = useRef<HTMLDivElement>(null);
    const cards = useRef(new Map<NodeId, HTMLElement>());

    const settled = still || landed;
    const active = hovered ?? (settled ? 'us' : null);

    useEffect(() => {
        const timeout = setTimeout(() => setLanded(true), OA_LANDS_MS);
        return () => clearTimeout(timeout);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        /* Fires once on observe, then on every resize. */
        const observer = new ResizeObserver(() => {
            const wide = window.matchMedia(WIDE).matches;
            const next: Partial<Record<NodeId, Edge>> = {};
            for (const node of nodes) {
                const from = node.parent && cards.current.get(node.parent);
                const to = cards.current.get(node.id);
                /* The family card is not drawn on phones. */
                if (from && to && from.offsetWidth > 0) next[node.id] = measureEdge(from, to, wide);
            }
            setEdges(next);
        });
        observer.observe(canvas);
        return () => observer.disconnect();
    }, [nodes]);

    /* The active record and everything above it, back to the family. */
    const lineage = new Set<NodeId>();
    for (let id = active ?? undefined; id; id = nodes.find((node) => node.id === id)?.parent) lineage.add(id);

    return (
        <div className="flex h-full flex-col bg-white">
            {/* Page header: the family and its record counts */}
            <div className="flex shrink-0 items-center gap-3 border-b border-card-border px-4 py-3 sm:px-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-primary">
                    <FolderOpen className="h-4 w-4" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-snug text-text-primary sm:text-[15px]">
                        Crystalline form of an SGLT2 inhibitor
                    </p>
                    <p className="truncate text-[11px] text-text-secondary [font-family:var(--font-dashboard-mono)]">DEMO-SGLT-002</p>
                </div>
                <div className="hidden shrink-0 gap-1.5 lg:flex">
                    {COUNTS.map((count, index) => (
                        <motion.span
                            key={count.label}
                            className="flex"
                            initial={still ? false : { opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.2 + index * 0.07, ease: EASE }}
                        >
                            <Tag className={count.tone}>{count.label}</Tag>
                        </motion.span>
                    ))}
                </div>
            </div>

            <div className="flex min-h-0 flex-1">
                {/* Canvas */}
                <div
                    ref={canvasRef}
                    className="relative flex min-w-0 flex-1 flex-col justify-center overflow-hidden bg-linear-to-b from-white to-[#f3f4fa] px-4 sm:px-5 lg:px-7"
                    onPointerLeave={() => setHovered(null)}
                >
                    <svg className="pointer-events-none absolute inset-0 h-full w-full" fill="none">
                        {nodes.map((node) => {
                            const edge = edges[node.id];
                            if (!edge) return null;
                            const { stroke } = KIND[node.kind];
                            const lit = lineage.has(node.id);
                            return (
                                <g key={node.id} className={`transition-opacity duration-300 ${hovered && !lit ? 'opacity-30' : ''}`}>
                                    <motion.path
                                        d={edge.path}
                                        stroke={stroke}
                                        strokeLinecap="round"
                                        className={`transition-[stroke-width] duration-300 ${lit ? '[stroke-width:2.5]' : '[stroke-width:1.5]'}`}
                                        initial={still ? false : { pathLength: 0, opacity: 0 }}
                                        animate={{ pathLength: 1, opacity: 1 }}
                                        transition={{
                                            pathLength: { duration: 0.45, delay: node.at - 0.25, ease: 'easeInOut' },
                                            opacity: { duration: 0.01, delay: node.at - 0.25 },
                                        }}
                                    />
                                    <motion.circle
                                        cx={edge.x}
                                        cy={edge.y}
                                        r={3}
                                        fill="#ffffff"
                                        stroke={stroke}
                                        strokeWidth={1.5}
                                        initial={still ? false : { opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ duration: 0.2, delay: node.at + 0.15 }}
                                    />
                                </g>
                            );
                        })}
                    </svg>

                    <div className="grid grid-cols-1 gap-y-2 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-8 lg:gap-x-10">
                        {nodes.map((node) => {
                            const lit = lineage.has(node.id);
                            /* The US case is pending until its office action lands. */
                            const waiting = node.id === 'us' && !settled;
                            return (
                                <motion.div
                                    key={node.id}
                                    ref={(element: HTMLDivElement | null) => {
                                        if (element) cards.current.set(node.id, element);
                                        else cards.current.delete(node.id);
                                    }}
                                    className={`min-w-0 ${node.place}`}
                                    initial={still ? false : { opacity: 0, y: 10, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.4, delay: node.at, ease: EASE }}
                                    onPointerEnter={() => setHovered(node.id)}
                                >
                                    <div
                                        className={`rounded-lg border border-l-4 px-3 py-1.5 transition-[opacity,box-shadow,translate] duration-300 motion-reduce:transition-none sm:py-2.5 ${KIND[node.kind].card} ${
                                            active === node.id
                                                ? '-translate-y-0.5 border-y-[#a5b4fc] border-r-[#a5b4fc] shadow-[0_0_0_2px_rgb(79_70_229/22%),0_10px_22px_rgb(15_23_42/14%)]'
                                                : 'border-y-card-border border-r-card-border shadow-[0_4px_10px_rgb(15_23_42/8%)]'
                                        } ${hovered && !lit ? 'opacity-45' : ''}`}
                                    >
                                        <div className="flex items-center justify-between gap-1.5">
                                            <p className={`truncate text-[10px] font-semibold uppercase leading-snug tracking-[0.04em] ${KIND[node.kind].text}`}>
                                                {KIND[node.kind].label}
                                            </p>
                                            <Tag className={waiting ? TAG.neutral : TAG[node.tone]}>{waiting ? 'Pending' : node.status}</Tag>
                                        </div>
                                        <p className="truncate text-[13px] font-semibold leading-snug text-text-primary">{node.title}</p>
                                        <dl className="mt-1 hidden space-y-0.5 sm:block">
                                            {node.meta.map(([label, value]) => (
                                                <div key={label} className="flex items-baseline justify-between gap-2 text-[11px] leading-normal">
                                                    <dt className="text-text-secondary">{label}</dt>
                                                    <dd className="truncate text-text-primary [font-family:var(--font-dashboard-mono)]">{value}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Canvas controls, as in the app */}
                    <div className="absolute right-4 bottom-4 hidden flex-col divide-y divide-card-border rounded-md border border-card-border bg-white text-text-secondary shadow-sm sm:flex">
                        {[Plus, Minus, Maximize2].map((Icon, index) => (
                            <span key={index} className="flex h-6 w-6 items-center justify-center">
                                <Icon className="h-3 w-3" strokeWidth={2} />
                            </span>
                        ))}
                    </div>
                </div>

                {/* Details of the active record; it opens on the US case */}
                <div className="hidden w-70 shrink-0 border-l border-card-border bg-page-bg-alt px-4 py-5 xl:block">
                    {nodes.filter((node) => node.id === active).map((node) => (
                        <SidePanel key={node.id} node={node} still={still} />
                    ))}
                </div>
            </div>
        </div>
    );
}
