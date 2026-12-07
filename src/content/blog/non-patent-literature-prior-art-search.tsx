import Link from 'next/link';
import type { BlogPost } from './types';

function Content() {
    return (
        <>
            <p>
                In life sciences, the first public description of an invention is often not a patent.
                It is a journal article, a preprint, a conference poster, or the registry entry for the
                trial that tests it. A prior art search that covers only patent databases can come back
                clean while a paper from the inventors&apos; own lab, or a registered trial of the same
                combination at the same dose, sits outside it.
            </p>
            <p>
                This guide covers non-patent literature (NPL) as prior art: what counts, how to search
                scientific papers and clinical trial registries, how to date what you find, and how to
                record it for the duty of disclosure. It is general information about US practice, with
                notes on Europe, and not legal advice for any particular matter.
            </p>

            <h2>What Counts as Non-Patent Prior Art</h2>
            <p>
                Under 35 U.S.C. 102(a)(1), a claimed invention is not novel if it was patented,
                described in a printed publication, in public use, on sale, or otherwise available to
                the public before its effective filing date. Printed publication is read broadly. The
                USPTO&apos;s examining guidance in MPEP 2128 treats electronic publications, including
                online databases and internet posts, as printed publications, available as of the date
                they were publicly posted. The test is public accessibility, decided on the facts of
                each case.
            </p>
            <p>That reaches further than most researchers expect:</p>
            <ul>
                <li>
                    <strong>Conference posters.</strong> In <em>In re Klopfenstein</em> (Fed. Cir.
                    2004), a poster displayed for two and a half days at a scientific meeting was held to
                    be a printed publication, although no copies were handed out.
                </li>
                <li>
                    <strong>Theses.</strong> In <em>In re Hall</em> (Fed. Cir. 1986), a doctoral thesis
                    that had been catalogued and shelved in a university library was held to be
                    publicly accessible.
                </li>
                <li>
                    <strong>Preprints.</strong> A preprint is public from the moment it is posted, well
                    before peer review or journal publication.
                </li>
            </ul>

            <h3>Your own publication can be prior art</h3>
            <p>
                US law gives inventors a one-year grace period: under 35 U.S.C. 102(b)(1)(A), the
                inventor&apos;s own disclosure made one year or less before the effective filing date
                is not prior art against the claim. Europe works differently. Under Article 54 EPC, the
                state of the art includes everything made available to the public before the filing
                date, or the priority date where one is validly claimed, and Article 55 EPC disregards a disclosure only in narrow cases, such as evident
                abuse or display at an officially recognised international exhibition, within six
                months before filing. A paper published before that date can therefore
                defeat a European patent on the same invention, whoever wrote it. Search the
                inventors&apos; own publications first.
            </p>

            <h2>Searching Scientific Papers</h2>
            <p>
                Literature search uses the same method as patent search, with a different vocabulary.
                Papers use the terms of a field, not the abstractions of patent drafting, so the
                synonym lists you built for patents need revisiting: nonproprietary drug names and
                development codes, assay names, model organisms and the abbreviations a field takes for
                granted. Our guide to{' '}
                <Link href="/blog/boolean-patent-search-query-guide/">Boolean patent search</Link>
                {' '}covers building concepts and synonyms in detail.
            </p>

            <h3>Date every paper by when it became public</h3>
            <p>
                A paper often has several dates: preprint posting, online publication ahead of print,
                and the issue date. For prior art, the date that matters is when the content first
                became publicly accessible, which is often the earliest of these. Record the date and
                where you found it. If the electronic and print versions differ appreciably, MPEP 2128
                notes that each may need to be cited as a separate reference.
            </p>

            <h3>Do not drop retracted papers silently</h3>
            <p>
                A retraction notice does not unpublish a paper. The original text usually remains
                available, marked as retracted, and it was public before the notice was issued. Keep
                retracted works in your search, note the retraction in your record, and let counsel
                decide what weight they carry.
            </p>

            <h3>Go straight to a record by its identifier</h3>
            <p>
                When you already know the paper, search by identifier instead of by title. A DOI is
                the persistent identifier assigned to a published work, and a PMID identifies a record
                in PubMed. Searching by either returns the exact record, without the near-duplicates a
                title search produces.
            </p>

            <h2>Clinical Trial Registries as Prior Art</h2>
            <p>
                For pharmaceutical inventions, trial registries are among the earliest public sources.
                ClinicalTrials.gov, run by the US National Library of Medicine, assigns each study an
                identifier made of NCT and eight digits. Under section 801 of the Food and Drug
                Administration Amendments Act (FDAAA 801) and its rule at 42 CFR Part 11, applicable
                clinical trials must be registered no later than 21 days after the first participant is
                enrolled. A registry entry can therefore describe the intervention, its dose, the
                condition and the outcome measures years before any results are published.
            </p>
            <p>Three points matter when you search registries for prior art:</p>
            <ol>
                <li>
                    <strong>Records change.</strong> Sponsors update entries as a study progresses, and
                    the version that matters is the one public before your filing date.
                    ClinicalTrials.gov keeps the history of each record, so check the version history
                    before relying on what a record says today.
                </li>
                <li>
                    <strong>Registries are not results.</strong> An entry discloses what was planned, not
                    what was found. Whether a registered protocol discloses enough to anticipate a claim
                    depends on what it says and on the claim, and is a judgment for counsel.
                </li>
                <li>
                    <strong>One registry is not the world.</strong> Trials run outside the United States
                    may appear only in other registries, such as the EU Clinical Trials Information
                    System or the national registries searchable through the WHO International Clinical
                    Trials Registry Platform.
                </li>
            </ol>

            <h2>Record Non-Patent Art for the Duty of Disclosure</h2>
            <p>
                Everyone associated with filing and prosecuting a US application owes a duty of candor
                under 37 CFR 1.56, including disclosing information known to be material to
                patentability. Material references are usually submitted in an information disclosure
                statement, and 37 CFR 1.98 requires a legible copy of each cited publication other than
                US patents and US patent application publications. For non-patent literature, that
                means keeping the document itself, not just a link to it.
            </p>
            <p>
                Save each paper or registry record as you found it, with its full citation, its public
                date and the date you retrieved it. Record the queries and databases you searched as
                well, so the search can be repeated and its coverage explained.
            </p>

            <h2>Search Patents, Papers and Trials Together</h2>
            <p>
                The three sources answer different parts of the same question. Patents show what has
                been claimed and disclosed by companies, papers show what researchers have published,
                and registries show what is being tested in people. For a drug program, a practical
                order is to search the compound in patents, follow it to the trials that test it, and
                then search the literature with the terms those trials and patents use. Run the same
                concepts across all three, adjusting the vocabulary for each.
            </p>

            <h2>How Design Your Invention Brings Papers and Trials Into Prior Art Search</h2>
            <p>
                The{' '}
                <Link href="/patent-search/">prior art search</Link> in our IP management platform
                puts patents, papers and clinical trials on tabs of the same search screen. The Papers
                tab searches 320M+ scholarly works from OpenAlex, by title and author by default with
                abstracts on request. It filters by year, type and open access, includes or leaves out
                retracted works, and goes straight to a paper when you type its DOI or PubMed id.
            </p>
            <p>
                In drug-discovery workspaces, the Trials tab searches 600,000+ registered studies from
                ClinicalTrials.gov, filtered by phase, status and first posted date, and an NCT number
                goes straight to the study. Each record shows its sponsor, conditions, interventions,
                enrolment and dates. From the patent side, a patent&apos;s Clinical Trials tab lists
                registered trials of the compounds it discloses; those links are automated, so confirm
                them against the original records before relying on them.
            </p>
            <p>
                A paper you find can be saved to the patent family as non-patent prior art, so patents
                and literature sit in one reference list and travel together into the prior art step of{' '}
                <Link href="/ai-patent-drafting/">AI patent drafting</Link>. Results are a research
                aid; materiality and patentability are judgments for qualified counsel.
            </p>

            <h2>Search Beyond Patents Before You File</h2>
            <p>
                For pharmaceutical and research-driven inventions, a search limited to patents answers
                only part of the question. Search the inventors&apos; own publications, the field&apos;s
                literature and the trial registries, date each reference by when it became public, and
                keep a copy of everything that might be material. The reference that matters most is
                often the one that was never filed at a patent office.
            </p>
        </>
    );
}

export const post: BlogPost = {
    slug: 'non-patent-literature-prior-art-search',
    title: 'Prior Art Beyond Patents: Searching Papers and Clinical Trials',
    shortTitle: 'Papers and Trials as Prior Art',
    description:
        'Search non-patent literature for prior art: papers, preprints, posters and trial registries, how to date each one, and how to record it for an IDS.',
    publishedAt: '2026-12-07',
    author: { name: 'Design Your Invention Team', role: 'IP Management Specialists' },
    category: 'Patent Search',
    topic: 'patent-search',
    readingTime: '7 min read',
    keywords: [
        'non-patent literature search',
        'NPL prior art',
        'clinical trial prior art',
        'scientific literature prior art search',
        'printed publication prior art',
        'information disclosure statement',
        'prior art search',
    ],
    content: Content,
};
