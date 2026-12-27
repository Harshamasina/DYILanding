'use client';

import { useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { updateTreeNodes, resetTreeNodes } from '@/lib/treeProgress';

interface TreeNodeConfig {
    elementId: string;
    label: string;
    isDark?: boolean;
    /** Amber node: the sections whose label is amber (compliance, security, trust). */
    isAccent?: boolean;
}

const TREE_NODE_IDS: TreeNodeConfig[] = [
    { elementId: 'tree-features', label: 'Docketing' },
    { elementId: 'tree-search', label: 'Patent Search' },
    { elementId: 'tree-ai', label: 'Drafting' },
    { elementId: 'tree-office-actions', label: 'Office Actions' },
    { elementId: 'tree-import', label: 'Import' },
    { elementId: 'tree-security', label: 'Security', isDark: true, isAccent: true },
    { elementId: 'tree-faq', label: 'FAQ' },
    { elementId: 'tree-contact', label: 'Contact' },
    // Final branch: the Enterprise Trust eyebrow inside the Footer's trust
    // card. isDark because the trust card sits on a navy-light surface and
    // uses the lighter indigo color for contrast (matches Security pattern).
    { elementId: 'tree-end', label: 'Enterprise Trust', isDark: true, isAccent: true },
];

function nodeDotClass(node: ComputedNode): string {
    if (node.isAccent) {
        return node.isDark
            ? 'bg-compliance-on-dark border-white/20 shadow-compliance-on-dark/30'
            : 'bg-compliance border-white shadow-compliance/30';
    }
    return node.isDark
        ? 'bg-primary-light border-white/20 shadow-primary-light/30'
        : 'bg-primary border-white shadow-primary/30';
}

/* Inline because the branch width is computed; the colours mirror the tokens
   in globals.css (compliance, compliance-on-dark, tree-line, primary-light). */
function branchColor(node: ComputedNode): string {
    if (node.isAccent) return node.isDark ? '#f59e0b' : '#d97706';
    return node.isDark ? '#818cf8' : '#6366F1';
}

/* The drawn line starts this far above the spine's origin and fades in over
   it, so the spine reads as already running rather than starting at a point.
   Matches the mask's 56px fade below. */
const LEAD_IN = 56;

/* The rail shows from this width (min-[1360px] on the wrapper below). */
const RAIL_QUERY = '(min-width: 1360px)';

function subscribeRail(onChange: () => void): () => void {
    const query = window.matchMedia(RAIL_QUERY);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

interface ComputedNode {
    elementId: string;
    top: number;
    /* Branch length in px, so the line ends just before the section mark at
       any viewport width. */
    branch: number;
    label: string;
    isDark: boolean;
    isAccent: boolean;
}

export function TreeSpine() {
    const pathname = usePathname();
    const isHomepage = pathname === '/';
    const railShown = useSyncExternalStore(subscribeRail, () => window.matchMedia(RAIL_QUERY).matches, () => false);

    const [nodes, setNodes] = useState<ComputedNode[]>([]);
    const [treeStart, setTreeStart] = useState(0);
    const [treeEnd, setTreeEnd] = useState(0);
    const [ready, setReady] = useState(false);

    /* Line progress covers the lead-in plus the spine, so the line's tip
       always sits at the viewport middle, one px drawn per px scrolled. */
    const rawProgress = useMotionValue(0);
    const progress = useSpring(rawProgress, {
        stiffness: 120,
        damping: 35,
        restDelta: 0.001,
    });

    const [visibleNodes, setVisibleNodes] = useState<boolean[]>([]);
    const [endVisible, setEndVisible] = useState(false);

    const calculatePositions = useCallback(() => {
        // The tree starts below the demo film, which belongs to the lifecycle
        // above it and has no rail beside it. The line itself begins LEAD_IN
        // above startY, so starting at the film section's bottom edge keeps
        // it clear of the figure frame. Without the film, fall back to the
        // lifecycle section's bottom.
        const demoEl = document.getElementById('demo-video');
        const dashboardEl = document.getElementById('hero-dashboard');
        if (!demoEl && !dashboardEl) return;

        const startY = demoEl
            ? demoEl.getBoundingClientRect().bottom + window.scrollY
            : (dashboardEl as HTMLElement).getBoundingClientRect().bottom + window.scrollY - 40;

        const positions: ComputedNode[] = [];
        // Mirrors the spine's CSS left below; the branch starts 15px into it.
        const spineLeft = Math.max(16, (window.innerWidth - 1280) / 2 - 72);

        TREE_NODE_IDS.forEach((node) => {
            const el = document.getElementById(node.elementId);
            if (el) {
                const rect = el.getBoundingClientRect();
                positions.push({
                    elementId: node.elementId,
                    // Aim the branch at the vertical centre of the section
                    // mark (the dot is 14px and the line sits at its middle,
                    // 9px below the wrapper's top once the +2 offset applies).
                    top: rect.top + rect.height / 2 + window.scrollY - startY - 9,
                    branch: Math.max(24, rect.left - (spineLeft + 15) - 4),
                    label: node.label,
                    isDark: node.isDark ?? false,
                    isAccent: node.isAccent ?? false,
                });
            }
        });

        // End at the Enterprise Trust eyebrow inside the Footer's trust card.
        // The spine extends past the CtaSection and terminates at the vertical
        // center of this element. Fallback to CtaSection center if the element
        // is ever missing (e.g. during hot-reload transitions).
        const endEl = document.getElementById('tree-end');
        let endY = 5000;
        if (endEl) {
            const endRect = endEl.getBoundingClientRect();
            endY = endRect.top + endRect.height / 2 + window.scrollY - startY;
        } else {
            const ctaEl = document.querySelector('#main-content > section:last-child');
            if (ctaEl) {
                const ctaRect = ctaEl.getBoundingClientRect();
                endY = ctaRect.top + ctaRect.height / 2 + window.scrollY - startY;
            }
        }

        setTreeStart(startY);
        setTreeEnd(endY);
        setNodes(positions);
        setVisibleNodes(new Array(positions.length).fill(false));
        setReady(true);
    }, []);

    /* Without the rail there is nothing to draw, but FadeIn still waits for
       its node. An observer reports each node as it passes the middle of the
       screen, so phones never measure the whole page (it forced a full layout
       during load) or run work on every scroll. The tall top margin counts a
       node that has already gone by, as after a jump to an anchor. */
    useEffect(() => {
        if (!isHomepage || railShown) return;
        const observer = new IntersectionObserver(
            (entries) => {
                const updates: Record<string, boolean> = {};
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    updates[entry.target.id] = true;
                    observer.unobserve(entry.target);
                }
                updateTreeNodes(updates);
            },
            { rootMargin: '100000px 0px -50% 0px' },
        );
        TREE_NODE_IDS.forEach(({ elementId }) => {
            const element = document.getElementById(elementId);
            if (element) observer.observe(element);
        });
        return () => observer.disconnect();
    }, [isHomepage, railShown]);

    // Recalculate positions on mount, route change, and resource load
    useEffect(() => {
        if (isHomepage && !railShown) return;
        if (!isHomepage) {
            // Reset state when navigating away from homepage
            setReady(false);
            setNodes([]);
            rawProgress.set(0);
            resetTreeNodes();
            return;
        }

        function recalc() {
            requestAnimationFrame(calculatePositions);
        }

        // After fonts swap in
        document.fonts.ready.then(recalc);

        // After all resources (images) load: check if already done
        if (document.readyState === 'complete') {
            recalc();
        } else {
            window.addEventListener('load', recalc);
        }

        // Safety: recalculate after hero image has definitely painted
        // and after client-side navigation has rendered the DOM
        const safety1 = setTimeout(recalc, 500);
        const safety2 = setTimeout(recalc, 2000);

        window.addEventListener('resize', calculatePositions);
        return () => {
            window.removeEventListener('load', recalc);
            window.removeEventListener('resize', calculatePositions);
            clearTimeout(safety1);
            clearTimeout(safety2);
        };
    }, [calculatePositions, isHomepage, railShown, rawProgress]);

    // Scroll handler
    useEffect(() => {
        if (!railShown || !ready || treeEnd === 0) return;

        function onScroll() {
            const scrollY = window.scrollY;
            const viewportMid = scrollY + window.innerHeight * 0.5;
            const treeProgress = (viewportMid - treeStart) / treeEnd;
            const clamped = Math.max(0, Math.min(treeProgress, 1));
            const lineProgress = (viewportMid - treeStart + LEAD_IN) / (treeEnd + LEAD_IN);
            rawProgress.set(Math.max(0, Math.min(lineProgress, 1)));

            const drawnLength = clamped * treeEnd;
            const newVisible = nodes.map((node) => drawnLength >= node.top);
            setVisibleNodes(newVisible);
            setEndVisible(clamped > 0.95);

            // Publish to external store so FadeIn can read it
            const updates: Record<string, boolean> = {};
            nodes.forEach((node, i) => {
                updates[node.elementId] = newVisible[i];
            });
            updateTreeNodes(updates);
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        return () => window.removeEventListener('scroll', onScroll);
    }, [railShown, ready, treeStart, treeEnd, nodes, rawProgress]);

    if (!ready || nodes.length === 0) return null;

    // Shown from 1360px: below that the content edge sits within about 40px of
    // the spine, so the rail would run into the section marks.
    return (
        <div
            className="hidden min-[1360px]:block absolute pointer-events-none z-10"
            style={{
                top: treeStart,
                left: 'max(16px, calc((100vw - 80rem) / 2 - 72px))',
                height: treeEnd,
                width: 80,
            }}
        >
            {/* One line from the lead-in to the end, so there is no seam. The
                fade lives on this unscaled wrapper, so it stays 56px however
                far the line inside has been drawn. */}
            <div
                className="absolute inset-x-0 [mask-image:linear-gradient(to_bottom,transparent,black_56px)]"
                style={{ top: -LEAD_IN, height: treeEnd + LEAD_IN }}
            >
                {/* Background track: faint guide line */}
                <div className="absolute left-1.5 top-0 h-full w-0.5 rounded-full bg-primary/6" />

                {/* Animated drawn line, scaled from the top */}
                <motion.div
                    className="absolute left-1 top-0 h-full w-1 rounded-full origin-top"
                    style={{
                        scaleY: progress,
                        background: 'linear-gradient(to bottom, #6366F1, #818cf8)',
                        boxShadow: '0 0 10px rgba(99, 102, 241, 0.35)',
                    }}
                />
            </div>

            {/* Node dots + branch lines */}
            {nodes.map((node, i) => (
                <div
                    key={node.label}
                    className="absolute"
                    style={{ top: node.top + 2, left: -1 }}
                >
                    {/* Node dot */}
                    <motion.div
                        className={`w-3.5 h-3.5 rounded-full border-2 shadow-md ${nodeDotClass(node)}`}
                        initial={{ scale: 0 }}
                        animate={visibleNodes[i] ? { scale: 1 } : { scale: 0 }}
                        transition={{ duration: 0.35, ease: 'backOut' }}
                    />

                    {/* Branch line: extends to connect with heading */}
                    <motion.div
                        className="absolute top-1.5 left-4 h-px origin-left"
                        style={{
                            width: node.branch,
                            backgroundColor: branchColor(node),
                            opacity: node.isDark ? 0.5 : node.isAccent ? 0.45 : 0.3,
                        }}
                        initial={{ scaleX: 0 }}
                        animate={visibleNodes[i] ? { scaleX: 1 } : { scaleX: 0 }}
                        transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
                    />
                </div>
            ))}

            {/* End dot */}
            <motion.div
                className="absolute w-4 h-4 rounded-full bg-primary border-2 border-white shadow-lg shadow-primary/40"
                style={{ top: treeEnd - 8, left: -2 }}
                initial={{ scale: 0 }}
                animate={endVisible ? { scale: 1 } : { scale: 0 }}
                transition={{ duration: 0.4, ease: 'backOut' }}
            />
        </div>
    );
}
