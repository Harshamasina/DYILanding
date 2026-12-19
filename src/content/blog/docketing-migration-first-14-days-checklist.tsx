import Link from 'next/link';
import type { BlogPost } from './types';

function Content() {
    return (
        <>
            <p>
                The import finished. The counts look right. It is tempting to call the migration done and
                switch off the old docket. Resist it. The two weeks after a docketing migration are when
                problems are cheapest to find: the old system is still there to compare against, the
                people who prepared the file still remember its quirks, and no deadline has been missed
                yet because of the move.
            </p>
            <p>
                This checklist turns those two weeks into a routine. It assumes you have planned and run
                the import itself, covered in our{' '}
                <Link href="/blog/patent-data-migration-csv-import/">CSV import guide for IP teams</Link>,
                and it works whether you moved a few hundred filings or several thousand.
            </p>

            <h2>Day 1: Reconcile the Counts</h2>
            <p>
                Start with arithmetic, because it is fast and it catches the largest errors.
            </p>
            <ul>
                <li>
                    <strong>Rows read equals rows written, plus rows skipped, plus rows not imported.</strong>{' '}
                    If the three do not add up to the size of your file, stop and find out why before you
                    check anything else.
                </li>
                <li>
                    <strong>Compare totals with the source.</strong> Count families, provisionals, PCT
                    filings and national cases in the old system and in the new one. A national case count
                    that is short by exactly one jurisdiction usually means a country code was not
                    recognised.
                </li>
                <li>
                    <strong>Read the skipped rows.</strong> A row skipped because the record already exists
                    is fine. Make sure every one of them really was already there.
                </li>
            </ul>

            <h2>Day 1: Work the Rows That Did Not Import</h2>
            <p>
                Every migration leaves some rows behind: a missing country, an impossible date such as 31
                February, an application number in the wrong column. Get the list of rows that were not
                imported, with the reason for each, and give it to one named person to resolve. Fix the
                source, then import those rows again. A well-built importer recognises the records already
                written and skips them, so re-running a corrected file is safe.
            </p>

            <h2>Days 2 to 5: Check the Deadlines Before Anyone Relies on Them</h2>
            <p>
                Deadlines are why the docket exists, so they get the most attention.
            </p>
            <ul>
                <li>
                    <strong>Compare the next 90 days, line by line.</strong> Export upcoming deadlines from
                    the old docket and the new one and compare them. Every difference is either an error in
                    the import, an error in the old docket, or a rule the new system applies differently.
                    All three are worth knowing. Our article on{' '}
                    <Link href="/blog/dual-docketing-patent-docket-audit/">shadow docket audits</Link>{' '}
                    explains how to read those differences.
                </li>
                <li>
                    <strong>Check the anchors.</strong> For a sample of cases in each jurisdiction, check
                    the filing and priority dates against the patent office record. A date read in the wrong
                    order, 3 April instead of 4 March, moves every deadline after it. See our guide to{' '}
                    <Link href="/blog/patent-spreadsheet-date-formats-migration/">date formats in patent spreadsheets</Link>.
                </li>
                <li>
                    <strong>Look at past-due items on purpose.</strong> Anything imported as open and past
                    due needs a decision from a person this week: finish it, close it, or correct the date.
                </li>
                <li>
                    <strong>Keep reminder emails quiet while you check.</strong> If your system lets you hold
                    deadline emails for the imported records, keep the hold on until this step is done, then
                    release it deliberately.
                </li>
            </ul>

            <h2>Days 2 to 5: Walk the Families</h2>
            <p>
                Family structure is where spreadsheets are weakest. Open the family view for your largest
                and most complex families and check that each provisional, PCT filing and national phase
                entry sits in the right family, in the right order. Then sort families by size and look at
                the extremes. A family with one filing that should have five, or with twenty that should
                have four, points to a family reference written two different ways in the source.
            </p>

            <h2>Week 1: Check Owners, Statuses and Fees</h2>
            <ul>
                <li>
                    <strong>Assignees.</strong> Reassign any open items that came in unassigned because
                    their owner was not a member of the new workspace.
                </li>
                <li>
                    <strong>Statuses.</strong> Spot-check cases whose status changed during the import, for
                    example to office action pending, and confirm the reason recorded with each change.
                </li>
                <li>
                    <strong>Annuities.</strong> For every case with a fee due in the next six months, check
                    the next unpaid year against your annuity provider. Our guide to{' '}
                    <Link href="/blog/patent-annuity-maintenance-fee-deadlines/">annuity and maintenance fee deadlines</Link>{' '}
                    lists what each office expects.
                </li>
            </ul>

            <h2>Week 2: Run Both Dockets, Then Switch</h2>
            <p>
                For the second week, enter new matters and new deadlines in both systems and compare the
                weekly deadline lists. When a full week passes with no unexplained difference, you have
                evidence, not hope, that the new docket is right. Then make the switch formal: set a date,
                tell the team which system is authoritative from that date, and set the old one to read
                only.
            </p>

            <h2>Keep the Evidence</h2>
            <p>
                A migration is a change to records that clients and regulators may ask about years later.
                Before you close the project, keep a copy of the source files, the account of each import
                (what every row became, the mapping and answers used, and who confirmed it), the list of
                rows that were not imported and how each was resolved, and the deadline comparison from
                days 2 to 5. For teams working under 21 CFR Part 11, our{' '}
                <Link href="/blog/fda-21-cfr-part-11-compliance-guide/">Part 11 guide</Link> explains why
                that record matters.
            </p>

            <h2>How Design Your Invention Supports the First 14 Days</h2>
            <p>
                The <Link href="/#import">portfolio import</Link> in Design Your Invention is built for this
                routine. Each import&apos;s result page counts what was written, skipped and not imported,
                and links each count to the list of records that import created. The rows that were not
                imported download as a file with a reason on every row, and the account of the import
                downloads as a workbook with every row, the mapping and answers used, and who confirmed it.
                Deadline emails for imported records can be held for 14 days while you check, and every
                import is recorded in the audit trail.
            </p>
            <p>
                Bringing office actions and annuity fees across as well? Read{' '}
                <Link href="/blog/import-office-action-annuity-history-docketing/">bringing docket history in without false alarms</Link>{' '}
                first.
            </p>
        </>
    );
}

export const post: BlogPost = {
    slug: 'docketing-migration-first-14-days-checklist',
    title: 'The First 14 Days After a Docketing Migration: A Verification Checklist',
    shortTitle: 'Post-Migration Checklist',
    description:
        'A day-by-day checklist for the two weeks after you move a patent docket: reconcile the counts, work the rows that did not import, check deadlines and families, then run both dockets before you switch.',
    publishedAt: '2026-12-19',
    author: { name: 'Design Your Invention Team', role: 'IP Management Specialists' },
    category: 'Data Migration',
    topic: 'docketing',
    readingTime: '8 min read',
    keywords: [
        'docketing migration checklist',
        'patent docket migration verification',
        'after docketing system migration',
        'docket data validation',
        'docketing data migration',
        'switch docketing systems',
    ],
    content: Content,
};
