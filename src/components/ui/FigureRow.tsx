import type { ReactNode } from 'react';
import { FadeIn } from '@/components/motion/FadeIn';
import { DeferredMount } from '@/components/motion/DeferredMount';
import { FigureFrame, HOME_FRAME_PADDING } from '@/components/ui/FigureFrame';
import { ReferenceAccordion } from '@/components/ui/ReferenceAccordion';
import type { ReferenceItem } from '@/components/ui/ReferenceList';

/* The height of a screen inside the row's frame. The frame's margin (6, 8,
   10px a side) comes out of it, so the framed figure is 440, 480, then 520px tall.
   Pass it to the animated screen as its heightClass. */
export const FIGURE_SCREEN_HEIGHT = 'h-[428px] sm:h-[464px] lg:h-[500px]';

interface FigureRowProps {
    /** The row's h3. */
    heading: ReactNode;
    /** The notes: one open at a time, all of them in the markup. */
    items: ReferenceItem[];
    /** Buttons and links under the notes. */
    actions: ReactNode;
    /** Which side the figure takes from lg; it follows the notes on phones. */
    figureSide?: 'left' | 'right';
    /** The animated screen. */
    children: ReactNode;
}

/* One product row as the Features section sets it: a heading, the notes as
   an accordion and the actions in one column, the animated screen on the
   dotted figure frame in the other. One grid for every width, so each part
   is in the page once. Stretch keeps the notes centred against the figure. */
export function FigureRow({ heading, items, actions, figureSide = 'right', children }: FigureRowProps) {
    return (
        <div className="figure-group grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-stretch lg:gap-12">
            <div className="flex h-full min-w-0 flex-col lg:justify-center">
                <FadeIn>
                    <h3 className="mb-4 text-2xl font-bold text-text-primary [font-family:var(--font-display)] sm:text-3xl lg:mb-6">
                        {heading}
                    </h3>
                </FadeIn>
                <ReferenceAccordion items={items} titleAs="h4" />
                <FadeIn delay={items.length * 0.08}>
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 pl-15">
                        {actions}
                    </div>
                </FadeIn>
            </div>

            <FadeIn delay={0.1} className={`h-full min-w-0 ${figureSide === 'left' ? 'lg:order-first' : ''}`}>
                <div className="flex h-full flex-col items-center justify-center">
                    <FigureFrame className={HOME_FRAME_PADDING}>
                        <DeferredMount className={`relative w-full ${FIGURE_SCREEN_HEIGHT}`}>
                            {children}
                        </DeferredMount>
                    </FigureFrame>
                </div>
            </FadeIn>
        </div>
    );
}
