'use client';

import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';

interface Section {
    id: string;
    label: string;
}

/* Prints the page. The print styles in globals.css drop the site header and
   footer and open every control, so the result is the "security overview". */
export function PrintButton({ children, className = '', label }: { children: React.ReactNode; className?: string; label?: string }) {
    return (
        <button type="button" onClick={() => window.print()} aria-label={label} className={`cursor-pointer print:hidden ${className}`}>
            {children}
        </button>
    );
}

/* The section the reader is in: the last one whose top has passed the fixed
   header, or the final one at the bottom of the page. */
function useActiveSection(sections: readonly Section[]): string | null {
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        function locate() {
            const passed = sections.filter(({ id }) => {
                const el = document.getElementById(id);
                return el ? el.getBoundingClientRect().top <= 140 : false;
            });
            const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
            setActive(atEnd ? sections[sections.length - 1].id : (passed[passed.length - 1]?.id ?? null));
        }
        locate();
        window.addEventListener('scroll', locate, { passive: true });
        window.addEventListener('resize', locate);
        return () => {
            window.removeEventListener('scroll', locate);
            window.removeEventListener('resize', locate);
        };
    }, [sections]);

    return active;
}

/* "On this page": a sticky numbered list beside the article on desktop, and a
   select above it on smaller screens. Both are plain anchor navigation. */
export function TrustNav({ sections }: { sections: readonly Section[] }) {
    const active = useActiveSection(sections);

    return (
        <>
            <nav aria-label="Trust Center topics" className="hidden lg:sticky lg:top-28 lg:block lg:self-start print:hidden">
                <p className="mb-3 text-base tracking-[0.04em] text-navy-light [font-family:var(--font-body)] [font-variant-caps:all-small-caps]">
                    On this page
                </p>
                <ol>
                    {sections.map(({ id, label }, index) => (
                        <li key={id}>
                            <a
                                href={`#${id}`}
                                aria-current={id === active ? 'location' : undefined}
                                className="flex items-center gap-3.5 rounded-r-md border-l-2 border-card-border px-3.5 py-3 text-sm text-text-secondary transition-colors hover:border-primary hover:bg-primary/[0.04] hover:text-primary aria-[current]:border-primary aria-[current]:bg-primary/[0.04] aria-[current]:font-bold aria-[current]:text-primary [font-family:var(--font-body)]"
                            >
                                <span aria-hidden="true" className="text-xs tabular-nums text-primary [font-family:var(--font-mono)]">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                {label}
                            </a>
                        </li>
                    ))}
                </ol>
                <PrintButton className="mt-5 inline-flex min-h-11 items-center gap-2.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark [font-family:var(--font-body)]">
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    Print or save PDF
                </PrintButton>
            </nav>

            <div className="mb-8 flex items-center gap-3 lg:hidden print:hidden">
                <select
                    aria-label="Jump to Trust Center topic"
                    value={active ?? ''}
                    onChange={(e) => {
                        window.location.hash = e.target.value;
                    }}
                    className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-lg border border-primary/20 bg-primary/[0.04] px-3 text-[0.9375rem] font-semibold text-primary [font-family:var(--font-body)]"
                >
                    <option value="" disabled>
                        On this page
                    </option>
                    {sections.map(({ id, label }) => (
                        <option key={id} value={id}>
                            {label}
                        </option>
                    ))}
                </select>
                <PrintButton label="Print or save PDF" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-primary transition-colors hover:bg-primary/[0.06]">
                    <Printer className="h-5 w-5" aria-hidden="true" />
                </PrintButton>
            </div>
        </>
    );
}
