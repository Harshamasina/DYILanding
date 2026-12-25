'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { FolderLock, Lock, PenLine, ScrollText, Signature, UsersRound, type LucideIcon } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { FadeIn } from '@/components/motion/FadeIn';
import { COMPLIANCE_ITEMS } from '@/lib/compliance-controls';

/* One icon per control, in the order of COMPLIANCE_ITEMS. */
const ICONS: readonly LucideIcon[] = [PenLine, ScrollText, Signature, Lock, UsersRound, FolderLock];

/* Home page: the Part 11-aligned controls as one amber band in place of a
   full section. The band is a rounded block the width of the content column. The six controls are tabs on a single ruled strip: pointing
   at one, focusing it or choosing it shows that control's one line under the
   strip, so the band stays a band and still says what each control does.
   The strip is six across when the band is wide enough, three by two or
   two by three when it is not (container queries, since the band and not
   the viewport sets the room).

   Nothing here links away. Every description stays in the markup whether it
   is showing or not (they are stacked in one grid cell and cross-fade), so
   the exported HTML and search crawlers read all six. The "not a
   certification" qualifier is on /pricing/, beside the full account. The
   band keeps the #compliance anchor the support page and blog posts link to. It has no
   section mark and no node on the tree spine. */
export function ComplianceRibbon() {
    const [active, setActive] = useState(0);
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const id = useId();

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const steps: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let next: number | null = null;
        if (event.key in steps) next = (index + steps[event.key] + COMPLIANCE_ITEMS.length) % COMPLIANCE_ITEMS.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = COMPLIANCE_ITEMS.length - 1;
        if (next === null) return;
        event.preventDefault();
        setActive(next);
        tabRefs.current[next]?.focus();
    };

    return (
        <section
            id="compliance"
            aria-label="FDA 21 CFR Part 11-aligned controls"
            className="relative bg-page-bg pb-16 lg:pb-24"
        >
            {/* The band is as wide as the page's content column, the same
                width as the demo video frame above, so it lines up with the
                other figures and stays clear of the tree spine. */}
            <Container>
                <FadeIn>
                    <div className="@container rounded-2xl border border-compliance-ink/20 bg-[#fcf8f5] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
                        <h2 className="text-2xl font-bold tracking-tight text-text-primary [font-family:var(--font-display)] sm:text-3xl">
                            FDA 21 CFR Part 11‑Aligned Controls, Built In
                        </h2>

                        <div className="mt-6 overflow-hidden rounded-xl border border-card-border bg-white shadow-sm shadow-compliance-ink/5">
                            {/* The hairlines between cells are the grid's own
                                background showing through a 1px gap. */}
                            <div
                                role="tablist"
                                aria-label="Part 11-aligned controls"
                                className="grid grid-cols-2 gap-px bg-card-border @xl:grid-cols-3 @5xl:grid-cols-6"
                            >
                                {COMPLIANCE_ITEMS.map((item, i) => {
                                    const Icon = ICONS[i];
                                    const selected = i === active;
                                    return (
                                        <button
                                            key={item.title}
                                            ref={(el) => {
                                                tabRefs.current[i] = el;
                                            }}
                                            type="button"
                                            role="tab"
                                            id={`${id}-tab-${i}`}
                                            aria-selected={selected}
                                            aria-controls={`${id}-panel-${i}`}
                                            tabIndex={selected ? 0 : -1}
                                            onClick={() => setActive(i)}
                                            onFocus={() => setActive(i)}
                                            onPointerEnter={(event) => {
                                                if (event.pointerType === 'mouse') setActive(i);
                                            }}
                                            onKeyDown={(event) => onKeyDown(event, i)}
                                            className={`group relative flex min-h-[4.25rem] cursor-pointer items-center gap-2.5 px-4 py-3 text-left transition-colors duration-200 motion-reduce:transition-none focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-compliance-ink ${selected ? 'bg-[#fdf8f1]' : 'bg-white'}`}
                                        >
                                            <Icon
                                                aria-hidden="true"
                                                className={`h-4 w-4 shrink-0 transition-colors duration-200 motion-reduce:transition-none ${selected ? 'text-compliance-ink' : 'text-text-muted'}`}
                                            />
                                            <span
                                                className={`text-[13px] font-semibold leading-snug transition-colors duration-200 motion-reduce:transition-none [font-family:var(--font-display)] ${selected ? 'text-compliance-ink' : 'text-text-primary'}`}
                                            >
                                                {item.title}
                                            </span>
                                            {/* The bar that ties the chosen cell to
                                                the line under the strip. */}
                                            <span
                                                aria-hidden="true"
                                                className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-compliance transition-transform duration-300 ease-out motion-reduce:transition-none ${selected ? 'scale-x-100' : 'scale-x-0'}`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            {/* All six lines share one cell, so the box is as
                                tall as the longest and never jumps. */}
                            <div className="grid border-t border-card-border px-4 py-4 sm:px-5">
                                {COMPLIANCE_ITEMS.map((item, i) => {
                                    const shown = i === active;
                                    return (
                                        <p
                                            key={item.title}
                                            role="tabpanel"
                                            id={`${id}-panel-${i}`}
                                            aria-labelledby={`${id}-tab-${i}`}
                                            aria-hidden={!shown}
                                            className={`col-start-1 row-start-1 text-sm leading-relaxed text-text-secondary transition-opacity duration-300 ease-out motion-reduce:transition-none [font-family:var(--font-body)] ${shown ? 'opacity-100' : 'invisible opacity-0'}`}
                                        >
                                            {item.description}
                                        </p>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </FadeIn>
            </Container>
        </section>
    );
}
