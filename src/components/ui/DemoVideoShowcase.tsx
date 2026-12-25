'use client';

import Image from 'next/image';
import { Play } from 'lucide-react';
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

/* The demo film on its own: the poster and its four chapters on the dotted
   figure frame, across the full content width, with no heading or button
   beside it. The poster is the play button. Pure markup; the video loads
   only when the shared modal opens. The block has no node on the tree
   spine, so it fades in on scroll, not when the spine reaches it. */
export function DemoVideoShowcase() {
    return (
        <WatchDemoLauncher>
            {(open) => (
                <FadeIn className="min-w-0">
                    <FigureFrame className="p-3 sm:p-4 lg:p-5">
                        <button
                            type="button"
                            onClick={() => open()}
                            aria-label="Play the product demo"
                            className="group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-card-border bg-white shadow-lg shadow-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        >
                            {/* Poster: the film's title card, the same image the
                                player shows while the video loads. */}
                            <Image
                                src="/thumb-film.jpg"
                                alt="Design Your Invention product demo: the patent docketing dashboard"
                                width={1280}
                                height={720}
                                loading="lazy"
                                sizes="(min-width: 1280px) 1180px, 100vw"
                                className="block h-auto w-full"
                            />

                            {/* Sits over the screen half of the title card, clear
                                of its wording. Outlined; fills on hover. */}
                            <span className="absolute left-[73%] top-1/2 -translate-x-1/2 -translate-y-1/2">
                                <span className="relative flex h-14 w-14 sm:h-18 sm:w-18 lg:h-24 lg:w-24 items-center justify-center rounded-full border-2 border-primary bg-white/85 transition-all duration-300 group-hover:scale-110 group-hover:border-transparent group-hover:bg-primary group-hover:shadow-xl group-hover:shadow-primary/40 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                                    <Play
                                        aria-hidden="true"
                                        className="relative ml-1 h-5 w-5 fill-primary sm:h-7 sm:w-7 lg:h-9 lg:w-9 text-primary transition-colors duration-300 group-hover:fill-white group-hover:text-white"
                                    />
                                </span>
                            </span>

                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-card-border bg-white px-2.5 py-0.5 text-xs tabular-nums text-text-secondary shadow-sm [font-family:var(--font-mono)]">
                                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
                                02:35
                            </span>
                        </button>

                        {/* Each chapter opens the film at its own timestamp. */}
                        <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {CHAPTERS.map((chapter) => (
                                <li key={chapter.title} className="min-w-0">
                                    <button
                                        type="button"
                                        onClick={() => open(chapter.start)}
                                        aria-label={`Play the demo from ${chapter.title}, ${chapter.time}`}
                                        className="group flex h-full w-full cursor-pointer flex-col gap-1 rounded-lg border border-card-border bg-white px-3 py-2.5 text-left transition-colors duration-200 hover:border-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                                    >
                                        <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-primary [font-family:var(--font-mono)]">
                                            <Play aria-hidden="true" className="h-3 w-3 fill-current" />
                                            {chapter.time}
                                        </span>
                                        <span className="text-[13px] font-semibold leading-snug text-text-primary [font-family:var(--font-display)]">
                                            {chapter.title}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </FigureFrame>
                </FadeIn>
            )}
        </WatchDemoLauncher>
    );
}
