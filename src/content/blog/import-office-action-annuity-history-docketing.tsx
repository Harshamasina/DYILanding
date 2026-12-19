import Link from 'next/link';
import type { BlogPost } from './types';

function Content() {
    return (
        <>
            <p>
                Moving filings into a new docketing system is the easy half of a migration. The cases have
                numbers, dates and jurisdictions, and once they are in, they sit quietly. History is
                different. Office actions and annuity fees carry deadlines, statuses and owners, and the
                moment they land in a system that sends reminders, they start talking.
            </p>
            <p>
                Done carelessly, the first morning after a history import looks like this: every attorney
                receives a digest of dozens of &quot;overdue&quot; items that were handled years ago, cases
                that were allowed show as waiting on a response, and annuities that were paid appear unpaid.
                Trust in the new docket is lost before anyone has used it. This guide covers the decisions
                that prevent that, and the order to make them in.
            </p>

            <h2>Filings First, History Second</h2>
            <p>
                Office actions and fees belong to cases, so the cases have to exist first. Import and check
                your families and filings, as described in our{' '}
                <Link href="/blog/patent-data-migration-csv-import/">CSV import guide</Link>, before you
                bring any history across. A history row that points at a case the new system does not hold
                should be blocked and reported, never used to create a half-empty case on the fly.
            </p>

            <h2>Decision 1: Which Office Actions Are Still Open?</h2>
            <p>
                Every office action in your history is either still open, meaning a response is due, or
                finished, meaning it was answered, withdrawn or superseded. The distinction matters more
                than any other field, because an open action produces a live deadline and a finished one
                is a record of what happened.
            </p>
            <ul>
                <li>
                    <strong>Mark the status explicitly in the source.</strong> A spreadsheet that only has
                    a &quot;response filed&quot; date column for some rows leaves the importer to guess.
                    Add a status column with a small set of values before you export.
                </li>
                <li>
                    <strong>Expect the system to ask about words it does not know.</strong> Firms write
                    &quot;Examiner letter&quot;, &quot;OA1&quot; or &quot;Non-final&quot; for the same
                    thing. A good importer asks once what each word means, applies the answer to every row
                    that uses it, and lets you keep a word as written without computing a deadline from it.
                </li>
                <li>
                    <strong>Watch for actions the system already has.</strong> If the new system syncs
                    with the USPTO, it may already have added an office action that your spreadsheet also
                    lists. The import should recognise the match and skip the row instead of creating a
                    duplicate with a second deadline.
                </li>
            </ul>

            <h2>Decision 2: What Should Happen to Past-Due Items?</h2>
            <p>
                Some open actions and unpaid fees in your file will have due dates that have already
                passed. Some of those are genuinely late and need attention today. Most are data that was
                never closed out in the old system. The import should not decide this for you. It should
                stop and ask, for the whole file at once, whether to bring those rows in as open and past
                due, so they show up for someone to review, or to leave them out and deal with them
                separately.
            </p>
            <p>
                Whichever you choose, export the list of past-due rows before you import, and give it to
                the docketing team as a work list. A past-due item that disappears without anyone deciding
                about it is exactly the kind of gap a migration is supposed to close.
            </p>

            <h2>Decision 3: Who Owns Each Open Item?</h2>
            <p>
                History files usually carry an assignee: the attorney or paralegal responsible for the
                response. Some of those people have left the firm, and some are listed by an email address
                the new system does not know. An open action assigned to nobody is safer than one assigned
                to an address that will never read it. Decide for each unknown assignee whether to import
                the item unassigned or leave it out, and reassign the unassigned items in the first week.
            </p>

            <h2>Decision 4: Should Deadline Emails Go Out Yet?</h2>
            <p>
                This is the decision most migrations forget. A docketing system that sends daily digests
                and stale-deadline alerts will treat every imported deadline as new and real from the
                moment it is written. That is correct for the long run and wrong for the first few days,
                while the team is still checking the result.
            </p>
            <p>
                The answer is a notification hold: for a set period after the import, deadlines created by
                that import stay visible in every screen of the system but are left out of the emails it
                pushes. The team checks the imported deadlines against the old docket, fixes what is wrong,
                and then releases the hold. Releasing early should always be possible, and the hold should
                end on its own if nobody remembers to release it.
            </p>

            <h2>Decision 5: Which Case Statuses Will Change?</h2>
            <p>
                Bringing in an open office action is not only a new record. It usually changes the status
                of its case, from filed or under examination to office action pending. In a regulated
                environment, a case status is a critical field, and changing it without a reason breaks
                the audit trail. Before you confirm a history import, you should be told how many cases
                will change status, and you should be able to record why. Each changed case should then
                show the change, the import that caused it and the reason in its own audit history. See our{' '}
                <Link href="/blog/fda-21-cfr-part-11-compliance-guide/">21 CFR Part 11 guide</Link> for why
                that matters.
            </p>

            <h2>Annuity Fees: Years, Not Rows</h2>
            <p>
                Annuity and maintenance fee history has its own trap. Fees are tracked by year, and the same
                year often appears in more than one source: once in the fee tracker, once in an agent&apos;s
                invoice log. A case can only hold one fee for a given year. When the new system already has
                that year from another source, the row should be refused with a clear reason, not recorded
                a second time. Bring paid years across as history so the schedule is complete, and check
                the next unpaid year for every case against your fee provider. Our guide to{' '}
                <Link href="/blog/patent-annuity-maintenance-fee-deadlines/">annuity and maintenance fee deadlines</Link>{' '}
                covers what each office expects.
            </p>

            <h2>How Design Your Invention Handles History</h2>
            <p>
                The <Link href="/#import">portfolio import</Link> in Design Your Invention brings office
                actions and annuity fees in as their own record types, after your filings. Rows for cases
                the workspace does not hold are blocked and listed. Unfamiliar action type and status words
                are asked once for every row. Past-due items and unknown assignees are questions you answer
                for the whole file. Before you confirm, the review says how many cases will change status,
                and an office actions import that changes any status asks for a reason for change. At
                confirm you can hold deadline emails for 14 days while you check the result, and release
                them sooner from the import&apos;s page.
            </p>
            <p>
                Once the history is in, use our{' '}
                <Link href="/blog/docketing-migration-first-14-days-checklist/">first 14 days checklist</Link>{' '}
                to verify it before you release the hold.
            </p>
        </>
    );
}

export const post: BlogPost = {
    slug: 'import-office-action-annuity-history-docketing',
    title: 'Bringing Office Action and Annuity History Into a New Docket Without False Alarms',
    shortTitle: 'Importing Docket History',
    description:
        'The five decisions that keep a history import from flooding attorneys with false overdue alerts: open versus finished office actions, past-due items, assignees, deadline emails and case status changes.',
    publishedAt: '2026-12-19',
    author: { name: 'Design Your Invention Team', role: 'IP Management Specialists' },
    category: 'Data Migration',
    topic: 'docketing',
    readingTime: '9 min read',
    keywords: [
        'import office action history',
        'migrate annuity fee history',
        'docketing migration reminders',
        'patent docket history import',
        'office action docketing migration',
        'docketing data migration',
    ],
    content: Content,
};
