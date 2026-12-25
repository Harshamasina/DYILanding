'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, FileText, Lock, Search, UserRoundCheck } from 'lucide-react';
import type { TrustControlGroup, TrustControlTag, TrustGroupIcon } from '@/lib/trust-data';

const GROUP_ICONS: Record<TrustGroupIcon, typeof Lock> = {
    data: Lock,
    access: UserRoundCheck,
    audit: FileText,
};

const TAG_STYLES: Record<TrustControlTag, string> = {
    'Compliance Pro': 'border-compliance/40 bg-compliance/[0.06] text-compliance-ink',
    'On request': 'border-card-border bg-page-bg-alt text-text-secondary',
};

interface Topic {
    id: string;
    label: string;
}

interface TrustControlsProps {
    groups: TrustControlGroup[];
    /** The page's other sections, offered as "related" when a search matches their text. */
    topics: Topic[];
}

/* Lower case, hyphens to spaces, so "sign-in" and "signin" both find "sign-in". */
function normalize(value: string): string {
    return value.toLowerCase().replace(/[-\u2011]/g, ' ').replace(/\s+/g, ' ').trim();
}

/* One term per typed word. A hyphenated word stays one term ("sign-in" is the
   phrase "sign in"), so its short halves do not match on their own. */
function toTerms(value: string): string[] {
    return value.split(/\s+/).map(normalize).filter(Boolean);
}

function matches(haystack: string, terms: string[]): boolean {
    return terms.every((t) => haystack.includes(t) || haystack.replaceAll(' ', '').includes(t));
}

/* The control directory: a search box over every control, and one collapsible
   row per control. Every detail line is in the server-rendered markup; closed
   rows are collapsed to zero height, and a <noscript> rule on the page opens
   them when JavaScript is off. Print shows them all. */
export function TrustControls({ groups, topics }: TrustControlsProps) {
    const all = useMemo(() => groups.flatMap((g) => g.controls), [groups]);
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
    const [related, setRelated] = useState<Topic[]>([]);

    const terms = useMemo(() => toTerms(query), [query]);
    const searching = terms.length > 0;

    /* What each control is searched by: its text, its tag, its group and its
       hidden keywords. */
    const index = useMemo(
        () =>
            groups.flatMap((group) =>
                group.controls.map((control) => ({
                    id: control.id,
                    text: normalize(`${control.title} ${control.detail} ${control.keywords} ${control.tag ?? ''} ${group.title}`),
                })),
            ),
        [groups],
    );

    const visibleIds = useMemo(
        () => new Set(index.filter((entry) => !searching || matches(entry.text, terms)).map((entry) => entry.id)),
        [index, searching, terms],
    );

    /* A search opens every match; clearing it closes them again. It also lists
       the sections elsewhere on the page whose text matches, read from the
       document as the visitor types so the list cannot drift from the page. */
    function search(value: string) {
        setQuery(value);
        const next = toTerms(value);
        setOpen(new Set(next.length ? index.filter((entry) => matches(entry.text, next)).map((entry) => entry.id) : []));
        setRelated(
            next.length
                ? topics.filter((topic) => {
                      const el = document.getElementById(topic.id);
                      return el ? matches(normalize(el.innerText), next) : false;
                  })
                : [],
        );
    }

    const isOpen = (id: string) => open.has(id);
    const visible = all.filter((c) => visibleIds.has(c.id));
    const allOpen = visible.length > 0 && visible.every((c) => isOpen(c.id));

    /* A link to a control opens it: a shared URL, back and forward, and the
       hero card. The site's HashScroll handles in-page link clicks with
       pushState, which fires no hashchange, so clicks are watched as well. */
    const openControl = useCallback(
        (id: string) => {
            if (!all.some((c) => c.id === id)) return;
            setQuery('');
            setRelated([]);
            setOpen((prev) => new Set(prev).add(id));
        },
        [all],
    );

    useEffect(() => {
        const fromHash = () => openControl(decodeURIComponent(window.location.hash.slice(1)));
        const fromClick = (event: MouseEvent) => {
            const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
            if (link) openControl(decodeURIComponent((link.getAttribute('href') ?? '').slice(1)));
        };
        fromHash();
        window.addEventListener('hashchange', fromHash);
        document.addEventListener('click', fromClick);
        return () => {
            window.removeEventListener('hashchange', fromHash);
            document.removeEventListener('click', fromClick);
        };
    }, [openControl]);

    function toggle(id: string) {
        setOpen((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }

    function toggleAll() {
        setOpen(allOpen ? new Set() : new Set(visible.map((c) => c.id)));
    }

    return (
        <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center print:hidden">
                <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-primary/25 bg-white px-4 transition-shadow focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                    <Search className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => search(e.target.value)}
                        autoComplete="off"
                        aria-label="Search security controls"
                        aria-controls="trust-directory"
                        placeholder="Search controls"
                        className="min-w-0 flex-1 bg-transparent py-3 text-[0.9375rem] text-text-primary outline-none placeholder:text-text-muted [font-family:var(--font-body)]"
                    />
                    <output aria-live="polite" className="hidden shrink-0 text-xs tracking-wide text-text-secondary [font-family:var(--font-mono)] sm:block">
                        {searching ? `${visible.length} of ${all.length}` : `${all.length} controls`}
                    </output>
                </div>
                <div className="flex items-center justify-between gap-4">
                    <span aria-hidden="true" className="text-xs tracking-wide text-text-secondary [font-family:var(--font-mono)] sm:hidden">
                        {searching ? `${visible.length} of ${all.length}` : `${all.length} controls`}
                    </span>
                    <button
                        type="button"
                        onClick={toggleAll}
                        disabled={visible.length === 0}
                        aria-controls="trust-directory"
                        className="min-h-11 cursor-pointer rounded-lg px-1 text-sm font-semibold text-primary transition-colors hover:text-primary-dark disabled:cursor-default disabled:opacity-50 sm:border sm:border-primary/25 sm:bg-white sm:px-4 [font-family:var(--font-body)]"
                    >
                        {allOpen ? 'Collapse all' : 'Expand all'}
                    </button>
                </div>
            </div>

            {related.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary print:hidden [font-family:var(--font-body)]">
                    Related sections
                    {related.map((topic) => (
                        <a key={topic.id} href={`#${topic.id}`} className="font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
                            {topic.label}
                        </a>
                    ))}
                </p>
            )}

            <div id="trust-directory" className="mt-4 grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3 print:grid-cols-3 print:gap-2">
                {groups.map((group) => {
                    const Icon = GROUP_ICONS[group.icon];
                    const shown = group.controls.filter((c) => visibleIds.has(c.id));
                    return (
                        <div
                            key={group.title}
                            className={`overflow-hidden rounded-xl border border-card-border bg-white print:block ${shown.length === 0 ? 'hidden' : ''}`}
                        >
                            <h3 className="flex items-center gap-3 border-b border-card-border bg-page-bg-alt px-4 py-3.5 text-lg font-bold tracking-tight text-text-primary [font-family:var(--font-display)]">
                                <Icon className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.7} aria-hidden="true" />
                                {group.title}
                            </h3>
                            <ul className="px-4">
                                {group.controls.map((control) => {
                                    const expanded = isOpen(control.id);
                                    return (
                                        <li
                                            key={control.id}
                                            className={`border-b border-card-border last:border-b-0 print:block print:break-inside-avoid ${visibleIds.has(control.id) ? '' : 'hidden'}`}
                                        >
                                            {/* The anchor is the button, so a link to a control
                                                lands keyboard focus on its toggle. */}
                                            <button
                                                type="button"
                                                id={control.id}
                                                onClick={() => toggle(control.id)}
                                                aria-expanded={expanded}
                                                aria-controls={`${control.id}-detail`}
                                                className="group flex min-h-11 w-full scroll-mt-28 cursor-pointer items-center justify-between gap-3 rounded-sm py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                            >
                                                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                    <span className={`text-[0.9375rem] font-bold leading-snug transition-colors duration-200 group-hover:text-primary [font-family:var(--font-body)] ${expanded ? 'text-primary' : 'text-text-primary'}`}>
                                                        {control.title}
                                                    </span>
                                                    {control.tag && (
                                                        <span className={`rounded-[4px] border px-1.5 py-0.5 text-[10px] uppercase leading-none tracking-wider [font-family:var(--font-mono)] ${TAG_STYLES[control.tag]}`}>
                                                            {control.tag}
                                                        </span>
                                                    )}
                                                </span>
                                                <ChevronDown
                                                    className={`h-4 w-4 shrink-0 transition-[transform,color] duration-300 ease-out group-hover:text-primary motion-reduce:transition-none print:hidden ${expanded ? 'rotate-180 text-primary' : 'text-text-muted'}`}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            {/* Height and opacity animate on a one-row grid (0fr to
                                                1fr), the same way ReferenceAccordion opens. The text
                                                stays in the markup when closed. */}
                                            <div
                                                id={`${control.id}-detail`}
                                                aria-hidden={!expanded}
                                                className={`trust-detail grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none print:grid-rows-[1fr] print:opacity-100 ${expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                                            >
                                                <div className="overflow-hidden">
                                                    <p className="pb-3.5 text-sm leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                                        {control.detail}
                                                    </p>
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    );
                })}
            </div>

            {/* Print shows all fifteen controls whatever the search says, so the
                empty message must not print beside them. */}
            {visible.length === 0 && (
                <p className="mt-4 text-sm text-text-secondary print:hidden [font-family:var(--font-body)]">
                    No matching controls.{' '}
                    <button type="button" onClick={() => search('')} className="cursor-pointer font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
                        Clear search
                    </button>{' '}
                    or{' '}
                    <a href="#resources" className="font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
                        ask about a requirement
                    </a>
                    .
                </p>
            )}
        </div>
    );
}
