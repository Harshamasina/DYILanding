import Link from 'next/link';
import type { BlogPost } from './types';

function Content() {
    return (
        <>
            <p>
                Open almost any patent docket spreadsheet that has been passed between offices for a few
                years and you will find a cell that reads 03/04/2025. To a docketing clerk in London it is
                3 April. To one in Boston it is 4 March. Nothing in the cell says which, and the
                spreadsheet never complained, because to a spreadsheet both readings are perfectly valid
                dates.
            </p>
            <p>
                That ambiguity is harmless while the date sits in a column people read by eye. It stops
                being harmless the moment the file is imported into a docketing system that computes
                deadlines from it. A filing date read a month off moves every date derived from it: the
                12-month priority deadline, the 30- or 31-month national phase entry, the annuity
                schedule. This guide explains where ambiguous dates come from, why they are the most
                common silent error in a{' '}
                <Link href="/blog/patent-data-migration-csv-import/">patent data migration</Link>, and a
                method for reading them that never guesses.
            </p>

            <h2>Why a Wrong Date Is Worse Than a Missing One</h2>
            <p>
                A missing date fails loudly. The import rejects the row, someone looks at it, and it gets
                fixed. A misread date fails silently. The row imports cleanly, the case looks complete,
                and the deadline it produces is wrong by weeks or months.
            </p>
            <p>
                Consider a provisional filed on 4 March 2025 but read as 3 April 2025. The conversion and
                PCT deadline, 12 months from the provisional, now shows as 3 April 2026 instead of 4 March
                2026. The docket shows a comfortable month of headroom that does not exist. Every date
                computed downstream inherits the same error, and because the record looks complete, no one
                has a reason to check it. Our guide to{' '}
                <Link href="/blog/automated-patent-deadline-calculation-rules-engine/">automated deadline calculation</Link>{' '}
                shows how far a single trigger date travels through a rules engine.
            </p>

            <h2>Where Ambiguous Dates Come From</h2>
            <p>
                Patent dockets are unusually exposed to this problem, because the work is international by
                nature and the files move between people with different defaults.
            </p>
            <ul>
                <li>
                    <strong>Regional spreadsheet settings.</strong> Excel and Google Sheets display and
                    parse dates according to the computer&apos;s locale. The same file opened in the US
                    and in India shows the same stored value differently, and a date typed by hand is
                    stored according to whoever typed it.
                </li>
                <li>
                    <strong>Exports from older systems.</strong> Legacy docketing tools often export dates
                    as text in whatever format the server was configured with years ago.
                </li>
                <li>
                    <strong>Foreign associate reports.</strong> Status reports from agents in Europe and
                    Asia usually write dates day first, and they are often pasted straight into a US
                    firm&apos;s master sheet.
                </li>
                <li>
                    <strong>Copy and paste between workbooks.</strong> Pasting values from one workbook
                    into another can turn real dates into text, or text into dates, depending on the
                    settings of the receiving workbook.
                </li>
                <li>
                    <strong>Excel serial numbers.</strong> A date that reaches a CSV as 45720 is a count of
                    days, not a date. Read naively, it becomes nonsense.
                </li>
            </ul>

            <h2>Which Dates Can Be Read Safely</h2>
            <p>
                Not every format is ambiguous. Before you decide anything about a file, sort its date
                formats into the ones that read themselves and the ones that do not.
            </p>
            <ul>
                <li>
                    <strong>Year first (2025-03-04, 2025/03/04).</strong> Unambiguous. ISO 8601 is the
                    format to ask for whenever you can choose.
                </li>
                <li>
                    <strong>Month names (4 Mar 2025, March 4, 2025).</strong> Unambiguous, as long as the
                    month names are in a language the importer understands.
                </li>
                <li>
                    <strong>Dotted dates (04.03.2025).</strong> In practice these come from European
                    systems and are read day first.
                </li>
                <li>
                    <strong>A numeric date with a day above 12 (25/03/2025).</strong> Settled by itself:
                    there is no 25th month.
                </li>
                <li>
                    <strong>A numeric date with both parts 12 or under (03/04/2025).</strong> Genuinely
                    ambiguous. This is the case that needs a rule.
                </li>
                <li>
                    <strong>Two-digit years (03/04/25) and bare numbers (45720).</strong> Never safe to
                    guess. Is 25 the year 2025 or 1925? Is 45720 an Excel serial from Windows or from a
                    Mac workbook? These should be sent back to the source, not interpreted.
                </li>
            </ul>

            <h2>The Evidence Method: Let the File Tell You Its Order</h2>
            <p>
                The good news is that an ambiguous date rarely sits alone. A docket file of a few hundred
                rows almost always contains dates that settle the question. If a column holds 31/01/2026
                anywhere, that column is written day first, because there is no 31st month. One date that
                can only be read one way is evidence for every ambiguous date written the same way.
            </p>
            <p>The method works in four steps:</p>
            <ol>
                <li>
                    <strong>Count, column by column.</strong> For every date column, count the dates that
                    can only be day first, the dates that can only be month first, and the dates that could
                    be either.
                </li>
                <li>
                    <strong>Check that the columns agree.</strong> If filing dates, priority dates and grant
                    dates all point the same way, the whole file has one order. If one column says day
                    first and another says month first, the file was assembled from two sources and needs a
                    person to look at it.
                </li>
                <li>
                    <strong>Apply one order to the file.</strong> Read every numeric date in the file in the
                    order the evidence supports, and record that decision with the evidence behind it, so
                    anyone can see later why 03/04/2025 became 3 April.
                </li>
                <li>
                    <strong>Ask when there is no evidence.</strong> If every date in the file reads both
                    ways, no rule can decide. That is a question for the person who knows where the file
                    came from, and it should be asked once, before anything is written.
                </li>
            </ol>
            <p>
                The rule that matters most is the last one: never guess. A wrong guess costs far more
                than a question, and the question only has to be answered once per file.
            </p>

            <h2>A Pre-Import Checklist for Dates</h2>
            <ul>
                <li>Find out which office and which system produced the file, and what their date default is.</li>
                <li>Prefer an export with ISO dates (YYYY-MM-DD) if the source system offers one.</li>
                <li>Look for any date column with a value above 12 in the first position. That settles the order.</li>
                <li>Check whether different columns came from different sources, such as a pasted foreign associate report.</li>
                <li>Search for two-digit years and bare numbers, and fix them at the source.</li>
                <li>After import, compare the next ten upcoming deadlines with the old docket before you rely on the new one.</li>
            </ul>

            <h2>How Design Your Invention Reads Dates</h2>
            <p>
                The{' '}
                <Link href="/#import">portfolio import</Link> in Design Your Invention follows this method.
                It reads year-first dates, month names and dotted dates on their own, and it never guesses
                a two-digit year, a bare number or an ambiguous date with no order behind it. When you map
                your columns, it suggests a date order from the dates in your file that can only be read
                one way and shows that evidence beside the choice. If the columns disagree, or nothing in
                the file settles the order, you choose. Nothing is written until you have reviewed every
                row, and the order used is kept in the account of the import.
            </p>
            <p>
                For the rest of the migration, from inventory to the parallel run, see our{' '}
                <Link href="/blog/patent-data-migration-csv-import/">CSV import guide for IP teams</Link>,
                and for what to verify once the data is in, our{' '}
                <Link href="/blog/docketing-migration-first-14-days-checklist/">first 14 days checklist</Link>.
            </p>
        </>
    );
}

export const post: BlogPost = {
    slug: 'patent-spreadsheet-date-formats-migration',
    title: 'DD/MM or MM/DD? How Date Formats in Patent Spreadsheets Move Your Deadlines',
    shortTitle: 'Date Formats in Patent Data',
    description:
        'Why 03/04/2025 is the most common silent error in a patent data migration, which date formats are safe, and an evidence-based method for reading ambiguous dates without guessing.',
    publishedAt: '2026-12-19',
    author: { name: 'Design Your Invention Team', role: 'IP Management Specialists' },
    category: 'Data Migration',
    topic: 'filing-portfolio',
    readingTime: '8 min read',
    keywords: [
        'patent spreadsheet date format',
        'ambiguous dates data migration',
        'dd/mm vs mm/dd patent deadlines',
        'patent docket import dates',
        'docketing data migration',
        'patent data migration',
    ],
    content: Content,
};
