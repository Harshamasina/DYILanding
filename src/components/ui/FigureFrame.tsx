/** The thin dotted margin around the home page's section screens (Docketing
 *  to Import): 6, 8, then 10px. The hero, the demo video and the product and
 *  pricing pages set their own, wider one. */
export const HOME_FRAME_PADDING = 'p-1.5 sm:p-2 lg:p-2.5';

interface FigureFrameProps {
    children: React.ReactNode;
    /** Padding between the frame's edge and the figure, plus anything else
     *  the caller needs (the hero uses a wider margin than the sections). */
    className?: string;
    /** A band of brighter dots that sweeps across the dotted ground, left to
     *  right and back. The hero's figure uses it; the section figures do not. */
    wave?: boolean;
}

/* The drafting-paper frame a product figure sits on: a dotted ground inside
   a ruled, rounded border. Shared by the hero's product window and the
   animated screens in the home page sections, so every figure on the page
   reads as part of one set. The mockup-frame class keeps product mockups
   out of the page's balanced text wrapping (see globals.css).

   The wave is moved only by transforms, so it runs on the compositor: a
   soft-edged band slides across the frame while a layer of stronger dots
   inside it slides the other way by the same distance, which keeps those
   dots registered on the frame's own grid. It sits above the frame's ground
   and below the figure, and is off under reduced motion (see .frame-wave in
   globals.css). */
export function FigureFrame({ children, className = '', wave = false }: FigureFrameProps) {
    return (
        <div
            className={`mockup-frame w-full min-w-0 rounded-2xl border border-card-border bg-[#eef1f8] bg-[radial-gradient(rgba(79,70,229,0.16)_1px,transparent_1.2px)] bg-size-[16px_16px] ${wave ? 'relative isolate' : ''} ${className}`}
        >
            {wave && (
                <span
                    aria-hidden="true"
                    className="frame-wave pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
                >
                    <span className="frame-wave-band">
                        <span className="frame-wave-dots" />
                    </span>
                </span>
            )}
            {children}
        </div>
    );
}
