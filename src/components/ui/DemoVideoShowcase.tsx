'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { FadeIn } from '@/components/motion/FadeIn';
import { FigureFrame } from '@/components/ui/FigureFrame';
import { WatchDemoLauncher } from '@/components/ui/WatchDemoModal';

interface Chapter {
    title: string;
    /** Start offset into the demo (/dyi_film.mp4), in seconds. Offsets past the
        video length are clamped safely by VideoModal. */
    start: number;
    /** Human-readable marker shown beside the chapter title. */
    time: string;
}

/* Titles and timestamps only. What each area does is told once, in the
   lifecycle section above; here a chapter is a way into the film. */
const CHAPTERS: Chapter[] = [
    { title: 'Patent Docketing', start: 28, time: '00:28' },
    { title: 'Prior Art Search', start: 50, time: '00:50' },
    { title: 'AI Drafting', start: 68, time: '01:08' },
    { title: 'Office Actions', start: 99, time: '01:39' },
];

/* The preview is a silent loop cut from the film, one shot per chapter with
   short crossfades, the last fading back into the first. Its poster is its
   own first frame, so the still becomes the video without a visible swap.
   Each shot is cropped inside the app window: the film's own window shadow
   read as a dark border along the bottom.
   PREVIEW_CUTS holds the middle of each crossfade, in seconds: the moment
   one chapter hands over to the next. Re-cut the file, update these. */
const PREVIEW_SRC = '/demo-preview.mp4';
const PREVIEW_POSTER = '/demo-preview-poster.webp';
const PREVIEW_CUTS = [3.2, 6.6, 10, 13.4];
const PREVIEW_LENGTH = 13.6;

/** Which chapter is on screen at `time`, and how far through it is (0 to 1). */
function chapterAt(time: number): { index: number; progress: number } {
    const last = PREVIEW_CUTS[PREVIEW_CUTS.length - 1];
    /* The final crossfade already shows the first chapter again. */
    const t = time >= last ? time - PREVIEW_LENGTH : time;
    const index = PREVIEW_CUTS.findIndex((cut) => t < cut);
    const from = index === 0 ? last - PREVIEW_LENGTH : PREVIEW_CUTS[index - 1];
    return { index, progress: (t - from) / (PREVIEW_CUTS[index] - from) };
}

/** Reduced motion and data saver both get the still and nothing else. */
function prefersStill(): boolean {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches || connection?.saveData === true;
}

function DemoPreview({ open, filmOpen }: { open: (startTime?: number) => void; filmOpen: boolean }) {
    const frameRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const bars = useRef<(HTMLSpanElement | null)[]>([]);
    /** The section is close, so the loop may download. */
    const [near, setNear] = useState(false);
    const [onScreen, setOnScreen] = useState(false);
    /** Paused by the visitor, which scrolling away and back must not undo. */
    const [paused, setPaused] = useState(false);
    /** The first frame has played; the video can cover the still. */
    const [started, setStarted] = useState(false);
    const [active, setActive] = useState<number | null>(null);

    useEffect(() => {
        const frame = frameRef.current;
        if (!frame || prefersStill()) return;
        const nearby = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setNear(true);
                nearby.disconnect();
            },
            { rootMargin: '500px 0px' },
        );
        const visible = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.3 });
        nearby.observe(frame);
        visible.observe(frame);
        return () => {
            nearby.disconnect();
            visible.disconnect();
        };
    }, []);

    const shouldPlay = near && onScreen && !paused && !filmOpen;

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !shouldPlay) return;
        /* Refused in some low-power modes; the still simply stays. */
        video.play().catch(() => undefined);

        /* The bars are written straight to the DOM, so a playing preview
           re-renders only when the chapter changes. */
        let raf = 0;
        const follow = () => {
            if (video.currentTime > 0) {
                const { index, progress } = chapterAt(video.currentTime);
                setActive(index);
                bars.current.forEach((bar, i) => {
                    if (bar) bar.style.transform = `scaleX(${i === index ? progress : 0})`;
                });
            }
            raf = requestAnimationFrame(follow);
        };
        raf = requestAnimationFrame(follow);
        return () => {
            cancelAnimationFrame(raf);
            video.pause();
        };
    }, [shouldPlay]);

    return (
        <FigureFrame className="p-3 sm:p-4 lg:p-5">
            <div
                ref={frameRef}
                className="relative overflow-hidden rounded-xl border border-card-border bg-white shadow-lg shadow-primary/5"
            >
                {/* The frame's height is rarely a whole number of pixels, so a
                    still left under the video shows as a dark line along the
                    bottom. The video overlaps the frame by a pixel, and the
                    still goes once the video has faded in over it. */}
                <Image
                    src={PREVIEW_POSTER}
                    alt="Design Your Invention product demo: the patent docketing dashboard with deadlines, fees and recent family activity"
                    width={1600}
                    height={900}
                    loading="lazy"
                    className={`block h-auto w-full ${started ? 'opacity-0 transition-opacity delay-500 duration-0' : ''}`}
                />
                {near && (
                    <video
                        ref={videoRef}
                        src={PREVIEW_SRC}
                        width={1600}
                        height={900}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        aria-hidden="true"
                        tabIndex={-1}
                        onPlaying={() => setStarted(true)}
                        className={`absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)] max-w-none object-cover transition-opacity duration-500 ${started ? 'opacity-100' : 'opacity-0'}`}
                    />
                )}

                {/* The whole picture opens the film; the label sits in the
                    corner so nothing covers the product. */}
                <button
                    type="button"
                    onClick={() => open()}
                    aria-label="Watch the demo, 2:35, with sound"
                    className="group absolute inset-0 cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                >
                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full border border-card-border bg-white py-0.5 pr-2.5 pl-0.5 text-[11px] font-semibold text-text-primary shadow-lg shadow-navy/15 transition-[border-color,box-shadow,translate] duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-xl group-hover:shadow-primary/25 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 sm:right-5 sm:bottom-5 sm:gap-2.5 sm:py-1.5 sm:pr-4 sm:pl-1.5 sm:text-sm [font-family:var(--font-dashboard)]">
                        <span className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-primary transition-colors duration-300 group-hover:bg-primary-dark sm:h-8 sm:w-8">
                            <Play aria-hidden="true" className="ml-0.5 h-2.5 w-2.5 fill-white text-white sm:h-3.5 sm:w-3.5" />
                        </span>
                        Watch the demo
                        <span className="hidden font-normal tabular-nums sm:inline text-text-secondary [font-family:var(--font-dashboard-mono)]">2:35</span>
                    </span>
                </button>

                {started && (
                    <button
                        type="button"
                        onClick={() => setPaused((value) => !value)}
                        aria-label={paused ? 'Play the silent preview' : 'Pause the silent preview'}
                        className="absolute bottom-2.5 left-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white/90 text-text-secondary shadow-sm transition-colors duration-200 hover:border-primary/40 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:bottom-5 sm:left-5 sm:h-9 sm:w-9"
                    >
                        {paused ? (
                            <Play aria-hidden="true" className="ml-0.5 h-3.5 w-3.5 fill-current" />
                        ) : (
                            <Pause aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                        )}
                    </button>
                )}
            </div>

            {/* Each chapter lights up while its part of the preview plays, and
                opens the film at its own timestamp. */}
            <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CHAPTERS.map((chapter, index) => {
                    const current = active === index;
                    return (
                        <li key={chapter.title} className="min-w-0">
                            <button
                                type="button"
                                onClick={() => open(chapter.start)}
                                aria-label={`Play the demo from ${chapter.title}, ${chapter.time}`}
                                className={`card-lift relative flex h-full w-full cursor-pointer flex-col gap-1 overflow-hidden rounded-lg border bg-white px-3 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${current ? 'border-primary/35 shadow-md shadow-primary/10' : 'border-card-border'}`}
                            >
                                <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-primary [font-family:var(--font-mono)]">
                                    <Play aria-hidden="true" className="h-3 w-3 fill-current" />
                                    {chapter.time}
                                </span>
                                <span
                                    className={`text-[13px] font-semibold leading-snug transition-colors duration-500 [font-family:var(--font-display)] ${current ? 'text-primary-dark' : 'text-text-primary'}`}
                                >
                                    {chapter.title}
                                </span>
                                <span
                                    ref={(element) => {
                                        bars.current[index] = element;
                                    }}
                                    aria-hidden="true"
                                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary [transform:scaleX(0)]"
                                />
                            </button>
                        </li>
                    );
                })}
            </ol>
        </FigureFrame>
    );
}

/* The demo film on its own: the preview and its four chapters on the dotted
   figure frame, across the full content width, with no heading or button
   beside it. It scrolls with the page like any other figure: nothing pins,
   and nothing is tied to scroll position. The block has no node on the tree
   spine, so it fades in on scroll, not when the spine reaches it. */
export function DemoVideoShowcase() {
    return (
        <WatchDemoLauncher>
            {(open, filmOpen) => (
                <FadeIn className="min-w-0">
                    <DemoPreview open={open} filmOpen={filmOpen} />
                </FadeIn>
            )}
        </WatchDemoLauncher>
    );
}
