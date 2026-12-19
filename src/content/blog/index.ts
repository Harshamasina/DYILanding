import type { BlogPost } from './types';

import { post as whatIsIpManagement } from './what-is-ip-management-software';
import { post as patentDocketing } from './patent-docketing-best-practices';
import { post as patentDeadlineCalendarFeeds } from './patent-deadline-calendar-feeds-attorneys';
import { post as fdaCompliance } from './fda-21-cfr-part-11-compliance-guide';
import { post as pctFiling } from './pct-filing-management-tips';
import { post as portfolioAnalytics } from './patent-portfolio-analytics-roi';
import { post as aiPatentDrafting } from './ai-patent-drafting-guide';
import { post as patentDataMigration } from './patent-data-migration-csv-import';
import { post as npeCaseManagement } from './npe-case-management-guide';
import { post as freePriorArtSearch } from './free-prior-art-search-guide';
import { post as chatgptForPatents } from './can-i-use-chatgpt-to-write-a-patent';
import { post as section3dIndianPharma } from './section-3d-patentability-indian-pharma';
import { post as form27WorkingStatement } from './form-27-working-statement-compliance';
import { post as lossOfExclusivity } from './loss-of-exclusivity-loe-timeline-pharma';
import { post as deadlineRulesEngine } from './automated-patent-deadline-calculation-rules-engine';
import { post as dualDocketing } from './dual-docketing-patent-docket-audit';
import { post as deDocketing } from './patent-de-docketing-zero-touch-guide';
import { post as oaResponseDeadlines } from './uspto-office-action-response-deadlines';
import { post as annuityDeadlines } from './patent-annuity-maintenance-fee-deadlines';
import { post as officeActionAnalysis } from './how-to-analyze-a-uspto-office-action';
import { post as aiOfficeActionResponse } from './ai-office-action-response-uspto-guidance';
import { post as claimAmendments } from './claim-amendments-37-cfr-1-121-guide';
import { post as afterFinalOptions } from './after-final-rejection-options-uspto';
import { post as booleanPatentSearch } from './boolean-patent-search-query-guide';
import { post as fullTextPatentSearch } from './full-text-patent-search-description';
import { post as nonPatentLiterature } from './non-patent-literature-prior-art-search';
import { post as spreadsheetDateFormats } from './patent-spreadsheet-date-formats-migration';
import { post as docketHistoryImport } from './import-office-action-annuity-history-docketing';
import { post as migrationChecklist } from './docketing-migration-first-14-days-checklist';

const allPosts: BlogPost[] = [
    whatIsIpManagement,
    patentDocketing,
    patentDeadlineCalendarFeeds,
    fdaCompliance,
    pctFiling,
    portfolioAnalytics,
    aiPatentDrafting,
    patentDataMigration,
    npeCaseManagement,
    freePriorArtSearch,
    chatgptForPatents,
    section3dIndianPharma,
    form27WorkingStatement,
    lossOfExclusivity,
    deadlineRulesEngine,
    dualDocketing,
    deDocketing,
    oaResponseDeadlines,
    annuityDeadlines,
    officeActionAnalysis,
    aiOfficeActionResponse,
    claimAmendments,
    afterFinalOptions,
    booleanPatentSearch,
    fullTextPatentSearch,
    nonPatentLiterature,
    spreadsheetDateFormats,
    docketHistoryImport,
    migrationChecklist,
];

/** All posts sorted by publishedAt descending (newest first) */
export function getAllPosts(): BlogPost[] {
    return [...allPosts].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
}

/** Latest N posts (newest first). Used for footer, related-posts, etc. */
export function getLatestPosts(limit: number): BlogPost[] {
    return getAllPosts().slice(0, limit);
}

export function getPostBySlug(slug: string): BlogPost | undefined {
    return allPosts.find((p) => p.slug === slug);
}

export function getAllSlugs(): string[] {
    return allPosts.map((p) => p.slug);
}
