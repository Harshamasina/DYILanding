'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BlogCard } from '@/components/blog/BlogCard';
import { SelectField } from '@/components/ui/SelectField';
import { BLOG_TOPICS, isBlogTopic, type BlogTopic } from '@/content/blog/topics';
import type { BlogPostMeta } from '@/content/blog/types';

/**
 * Topic filter and client-side pagination for the blog index.
 *
 * Every post card is rendered into the static HTML; cards outside the chosen
 * topic or the current page are only visually hidden (Tailwind `hidden`),
 * never removed from the DOM. That keeps all post links crawlable for SEO
 * while readers filter and page through 6 at a time.
 *
 * The chosen topic is mirrored to `?topic=` with replaceState, so a filtered
 * view can be shared without adding a history entry per change. It is read
 * after mount, because the static HTML is the same for every query string.
 */
const PAGE_SIZE = 6;
const ALL = 'all';
type TopicFilter = BlogTopic | typeof ALL;

export function BlogPostsPaginated({ posts }: { posts: BlogPostMeta[] }) {
    const [page, setPage] = useState(1);
    const [topic, setTopic] = useState<TopicFilter>(ALL);
    const topRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fromUrl = new URLSearchParams(window.location.search).get('topic');
        if (isBlogTopic(fromUrl)) setTopic(fromUrl);
    }, []);

    const options = useMemo(() => {
        const count = (id: BlogTopic) => posts.filter((post) => post.topic === id).length;
        return [
            { value: ALL, label: `All topics (${posts.length})` },
            ...BLOG_TOPICS.map(({ id, label }) => ({ value: id, label: `${label} (${count(id)})` })),
        ];
    }, [posts]);

    const filtered = topic === ALL ? posts : posts.filter((post) => post.topic === topic);
    const position = new Map(filtered.map((post, i) => [post.slug, i]));
    const topicLabel = BLOG_TOPICS.find(({ id }) => id === topic)?.label;

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;

    function chooseTopic(value: string) {
        const next: TopicFilter = isBlogTopic(value) ? value : ALL;
        setTopic(next);
        setPage(1);
        const query = next === ALL ? '' : `?topic=${next}`;
        window.history.replaceState(null, '', `${window.location.pathname}${query}${window.location.hash}`);
    }

    function goToPage(next: number) {
        const clamped = Math.min(Math.max(1, next), totalPages);
        if (clamped === page) return;
        setPage(clamped);
        const reduce =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        topRef.current?.scrollIntoView({
            behavior: reduce ? 'auto' : 'smooth',
            block: 'start',
        });
    }

    return (
        <div ref={topRef} className="scroll-mt-28">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <p
                    aria-live="polite"
                    className="text-sm text-text-secondary [font-family:var(--font-body)]"
                >
                    <span className="font-semibold text-text-primary [font-family:var(--font-mono)]">
                        {filtered.length}
                    </span>{' '}
                    {filtered.length === 1 ? 'article' : 'articles'}
                    {topicLabel ? (
                        <>
                            {' '}in <span className="font-semibold text-text-primary">{topicLabel}</span>
                        </>
                    ) : (
                        ' across every topic'
                    )}
                </p>
                <div className="w-full sm:w-80">
                    <SelectField
                        label="Filter by topic"
                        name="topic"
                        size="sm"
                        value={topic}
                        options={options}
                        onChange={chooseTopic}
                    />
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => {
                    const i = position.get(post.slug);
                    const visible = i !== undefined && i >= start && i < end;
                    return (
                        <div key={post.slug} className={visible ? 'h-full' : 'hidden'}>
                            <BlogCard post={post} />
                        </div>
                    );
                })}
            </div>

            {totalPages > 1 && (
                <nav
                    aria-label="Blog pagination"
                    className="mt-14 flex items-center justify-center gap-2"
                >
                    <PagerArrow
                        direction="prev"
                        disabled={page === 1}
                        onClick={() => goToPage(page - 1)}
                    />

                    <ol className="flex items-center gap-2">
                        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                            <li key={p}>
                                <PageButton
                                    page={p}
                                    isActive={p === page}
                                    onClick={() => goToPage(p)}
                                />
                            </li>
                        ))}
                    </ol>

                    <PagerArrow
                        direction="next"
                        disabled={page === totalPages}
                        onClick={() => goToPage(page + 1)}
                    />
                </nav>
            )}
        </div>
    );
}

function PageButton({
    page,
    isActive,
    onClick,
}: {
    page: number;
    isActive: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-current={isActive ? 'page' : undefined}
            aria-label={`Go to page ${page}`}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isActive
                    ? 'bg-primary text-white shadow-sm shadow-primary/20'
                    : 'border border-card-border bg-white text-text-secondary hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary hover:shadow-sm'
            }`}
            style={{ fontFamily: 'var(--font-mono)' }}
        >
            {page}
        </button>
    );
}

function PagerArrow({
    direction,
    disabled,
    onClick,
}: {
    direction: 'prev' | 'next';
    disabled: boolean;
    onClick: () => void;
}) {
    const isPrev = direction === 'prev';
    const Icon = isPrev ? ChevronLeft : ChevronRight;

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={isPrev ? 'Previous page' : 'Next page'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-card-border bg-white text-text-secondary transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary hover:shadow-sm disabled:pointer-events-none disabled:opacity-40 disabled:hover:translate-y-0 cursor-pointer"
        >
            <Icon className="h-4.5 w-4.5" />
        </button>
    );
}
