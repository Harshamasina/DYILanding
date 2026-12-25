'use client';

import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { FadeIn } from '@/components/motion/FadeIn';
import type { ReferenceItem } from '@/components/ui/ReferenceList';

interface ReferenceAccordionProps {
    items: ReferenceItem[];
    /** 'compliance' sets the numerals in amber; everything else is indigo. */
    tone?: 'primary' | 'compliance';
    /** Element for each item's title, to keep the section's heading outline. */
    titleAs?: 'h3' | 'h4';
    /** Stagger offset for the first item, in seconds. */
    baseDelay?: number;
    className?: string;
}

/* ReferenceList as an accordion: the same hanging numerals (102, 104, 106)
   and titles, with each description folded under its title. One item is open
   at a time and the first starts open, so a column shows its four titles and
   one description instead of four paragraphs.

   Every description stays in the markup whether open or not, so the exported
   HTML and search crawlers read all of them. A closed panel is collapsed with
   grid rows (0fr to 1fr), which animates to the text's own height, and is
   hidden from assistive technology until its button opens it.

   One item is always open: choosing another closes it, and choosing the open
   one does nothing. So the open item's marker is a filled dot, not a close
   mark, and only the closed items show a plus and a pointer. */
export function ReferenceAccordion({
    items,
    tone = 'primary',
    titleAs: Title = 'h3',
    baseDelay = 0,
    className = '',
}: ReferenceAccordionProps) {
    const [open, setOpen] = useState(0);
    const id = useId();
    const numeral = tone === 'compliance' ? 'text-compliance-ink' : 'text-primary';

    return (
        <ol className={`border-t border-card-border ${className}`}>
            {items.map((item, i) => {
                const isOpen = open === i;
                const buttonId = `${id}-button-${i}`;
                const panelId = `${id}-panel-${i}`;
                return (
                    <li key={item.title} className="border-b border-card-border">
                        <FadeIn delay={baseDelay + i * 0.08}>
                            <Title>
                                <button
                                    type="button"
                                    id={buttonId}
                                    aria-expanded={isOpen}
                                    aria-disabled={isOpen}
                                    aria-controls={panelId}
                                    onClick={() => setOpen(i)}
                                    className={`group grid w-full grid-cols-[3rem_1fr_auto] items-center gap-x-3 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${isOpen ? 'cursor-default' : 'cursor-pointer'}`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`reference-numeral text-base font-semibold leading-snug tabular-nums [font-family:var(--font-display)] ${numeral}`}
                                    />
                                    <span
                                        className={`text-[15px] font-semibold leading-snug transition-colors duration-200 [font-family:var(--font-display)] ${isOpen ? 'text-primary' : 'text-text-primary group-hover:text-primary'}`}
                                    >
                                        {item.title}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className={`relative flex h-7 w-7 items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'border-primary bg-primary text-white' : 'border-card-border text-text-secondary group-hover:border-primary group-hover:text-primary'}`}
                                    >
                                        <Plus
                                            className={`h-3.5 w-3.5 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'scale-50 rotate-90 opacity-0' : 'opacity-100'}`}
                                            strokeWidth={2.4}
                                        />
                                        <span
                                            className={`absolute h-2 w-2 rounded-full bg-white transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                                        />
                                    </span>
                                </button>
                            </Title>
                            <div
                                id={panelId}
                                aria-hidden={!isOpen}
                                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                            >
                                <div className="overflow-hidden">
                                    <p className="pb-5 pl-15 pr-10 text-[13px] leading-relaxed text-text-secondary [font-family:var(--font-body)]">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        </FadeIn>
                    </li>
                );
            })}
        </ol>
    );
}
