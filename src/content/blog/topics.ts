/**
 * The topics a reader can filter the blog by.
 *
 * `category` on a post stays the fine-grained label shown on its card and
 * used to pick its social card illustration. `topic` is the broader group
 * the blog index filters on, so every topic holds enough articles to be
 * worth choosing. Order here is the order of the filter's options.
 */
export const BLOG_TOPICS = [
    { id: 'patent-search', label: 'Patent Search & Prior Art' },
    { id: 'docketing', label: 'Docketing & Deadlines' },
    { id: 'office-actions', label: 'Office Actions & Prosecution' },
    { id: 'ai-drafting', label: 'AI Patent Drafting' },
    { id: 'pharma-compliance', label: 'Pharma & Compliance' },
    { id: 'filing-portfolio', label: 'Filing & Portfolio' },
] as const;

export type BlogTopic = (typeof BLOG_TOPICS)[number]['id'];

export function isBlogTopic(value: string | null): value is BlogTopic {
    return BLOG_TOPICS.some((topic) => topic.id === value);
}
