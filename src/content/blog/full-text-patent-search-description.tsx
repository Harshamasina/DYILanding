import Link from 'next/link';
import type { BlogPost } from './types';

function Content() {
    return (
        <>
            <p>
                A patent tells you what it is about in its title and abstract, and what it protects in
                its claims. What it discloses is in the detailed description: the alternatives the
                drafter considered, the ranges they tested, the worked examples, and the variations
                added so the claims could be amended later. That is also where the reference that
                defeats your claims is most likely to be, and it is the part of the document that a
                title and abstract search never reads.
            </p>
            <p>
                This guide explains why full-text patent search finds prior art that other searches
                miss, when it only adds noise, how to read a full-text hit the way an examiner would
                cite it, and what the text of a patent leaves out. It is general information about
                searching and US practice, not legal advice for any particular matter.
            </p>

            <h2>A Patent Is Prior Art for Everything It Discloses</h2>
            <p>
                Claims are narrowed during prosecution and abstracts are short by design: US rules ask
                for an abstract of preferably no more than 150 words. Neither limits what the patent
                teaches. The USPTO&apos;s examining guidance, in MPEP 2123, states that patents are
                relevant as prior art for all they contain, and that a reference can be relied on for
                everything it would reasonably have suggested to a person of ordinary skill, including
                nonpreferred embodiments. Disclosed examples and preferred embodiments do not teach
                away from a broader disclosure.
            </p>
            <p>
                In practice, a patent that claims a coated tablet may describe, three pages into its
                description, a capsule alternative, a range of excipient amounts, and an optional
                third active ingredient. None of that reaches the abstract or the claims, and all of
                it is prior art against a later filing.
            </p>

            <h2>What Full-Text Search Finds That Abstract Search Misses</h2>
            <ul>
                <li>
                    <strong>Ranges and amounts.</strong> A dose, ratio or process temperature that
                    overlaps the range in your claim matters even when it appears in a single sentence.
                    Under MPEP 2144.05, a claimed range that overlaps or lies inside a range disclosed in
                    the prior art supports a prima facie case of obviousness, and MPEP 2131.03 explains
                    when a disclosed range can anticipate.
                </li>
                <li>
                    <strong>Optional and alternative features.</strong> Lists of alternatives
                    (&quot;the binder may be selected from&quot;) and optional components disclose each
                    option. The Federal Circuit has held that a reference describing a component as
                    optional teaches compositions both with and without it.
                </li>
                <li>
                    <strong>Working examples.</strong> Examples set out concrete formulations, process
                    conditions and test results, often the most specific disclosure in the document.
                </li>
                <li>
                    <strong>Background sections.</strong> The background describes the state of the art
                    as the drafter saw it, and often names the earlier references worth reading next.
                </li>
            </ul>

            <h2>When Full Text Adds Noise</h2>
            <p>
                Full-text search raises recall, and with it the number of results that mention your
                terms without disclosing anything relevant. Three habits keep it useful:
            </p>
            <ul>
                <li>
                    <strong>Avoid single broad terms.</strong> A word such as tablet, sensor or polymer
                    appears in boilerplate lists in thousands of descriptions. Search full text with at
                    least two or three concepts.
                </li>
                <li>
                    <strong>Prefer proximity to AND.</strong> Across a forty-page description, AND
                    matches terms that appear in unrelated sections. Requiring the terms within a few
                    words, or in the same sentence or paragraph, ties them to the same disclosure. Our
                    guide to{' '}
                    <Link href="/blog/boolean-patent-search-query-guide/">Boolean patent search</Link>
                    {' '}covers how to build those queries.
                </li>
                <li>
                    <strong>Read the matched passage, not the title.</strong> A full-text hit is only as
                    good as the paragraph that matched. Judge the result by that paragraph before
                    deciding whether to read the whole document.
                </li>
            </ul>

            <h2>Read a Hit the Way an Examiner Would Cite It</h2>
            <p>
                When an examiner relies on a description, the office action cites the passage, usually
                by paragraph number. Most US applications number their paragraphs in brackets, such as
                [0017] and [0018], following the format in 37 CFR 1.52(b)(6), and published US
                applications show paragraph numbers in the same form. Note the paragraph number of every passage you rely
                on. It is what your attorney will cite back, and it lets anyone on the team find the
                same text in seconds.
            </p>
            <p>Then check three things before you mark a hit as relevant:</p>
            <ol>
                <li>
                    <strong>Context.</strong> Read the paragraphs either side. The matched sentence may
                    describe the invention, a comparative example, or the prior art the drafter was
                    distinguishing, and those carry very different weight.
                </li>
                <li>
                    <strong>Frequency.</strong> A term that appears once in a list of alternatives is
                    a different disclosure from a term that runs through every example. How often your
                    terms appear across the whole document is a quick measure of how central they are.
                </li>
                <li>
                    <strong>Dates.</strong> Record the publication date and the earliest filing date the
                    document claims. Under US law, a US patent or published application naming another
                    inventor can be prior art as of its effective filing date, even when it published
                    after your own filing.
                </li>
            </ol>

            <h2>The Text Is Not the Whole Disclosure</h2>
            <p>
                Full-text search reads text, and a patent is more than its text. Drawings are prior art
                in their own right: MPEP 2125 notes that drawings can anticipate a claim if they
                clearly show the claimed structure, even when the feature shown is unexplained in the
                specification. Chemical structures, formulas and data tables are often published as
                images, so a compound drawn in a figure or a value given in a table will not match a
                text query. Older documents depend on character recognition, which introduces errors,
                and documents first published in other languages are searched through translations.
            </p>
            <p>
                The rule that follows is simple: a full-text hit tells you where to look, and the
                original document is what you rely on. Open the published PDF before you cite a
                passage, and check the figures and tables of every document you mark as relevant.
            </p>

            <h2>Know What Your Full-Text Search Covered</h2>
            <p>
                Full-text coverage differs by office and by year. Some collections hold the complete
                description, others only bibliographic data and an abstract. A search that returns
                nothing from a jurisdiction may simply not have read that jurisdiction&apos;s
                descriptions. Record which collections were searched in full text and which were
                searched by title, abstract and claims only, so the gaps are visible to whoever relies
                on the search.
            </p>

            <h2>How Design Your Invention Handles Description Search</h2>
            <p>
                The{' '}
                <Link href="/patent-search/">prior art search</Link> in our IP management platform
                searches the description of US publications from 2006. Turn on Search full text (US)
                and the search reads the description as well as the title, abstract and claims. Every
                result then quotes the description passage that matched, with your terms highlighted
                and counted across the whole document, so you can judge a hit before opening it. A
                full-text search runs in the background, usually for one to three minutes, and each
                workspace has a monthly allowance.
            </p>
            <p>
                A result opens on its Description tab at the matched passage. Descriptions read in
                place for US publications from 2006 and for EP, WO and 14 more offices. Tables,
                chemical structures and drawings are not shown in the text, so every description links
                to the original document for the full disclosure.
            </p>
            <p>
                References you save join the patent family as prior art and arrive in the prior art
                step of{' '}
                <Link href="/ai-patent-drafting/">AI patent drafting</Link>, so the claims are drafted
                against the passages you found. Search results are a research aid; whether a passage
                anticipates or renders a claim obvious is a judgment for qualified counsel.
            </p>

            <h2>Search the Description Before an Examiner Does</h2>
            <p>
                Examiners read descriptions as a matter of course. A prior art search that stops at
                titles, abstracts and claims leaves the most detailed disclosure in each document
                unread. Search the description with two or three concepts, read the matched passage,
                record the paragraph number, and confirm it against the original before the reference
                shapes your claims.
            </p>
        </>
    );
}

export const post: BlogPost = {
    slug: 'full-text-patent-search-description',
    title: 'Full-Text Patent Search: Why Prior Art Hides in the Description',
    shortTitle: 'Full-Text Patent Search',
    description:
        'Why prior art hides in a patent\'s detailed description, how to search it without the noise, and how to read a full-text hit the way an examiner cites it.',
    publishedAt: '2026-12-04',
    author: { name: 'Design Your Invention Team', role: 'IP Management Specialists' },
    category: 'Patent Search',
    topic: 'patent-search',
    readingTime: '7 min read',
    keywords: [
        'full-text patent search',
        'search patent descriptions',
        'patent description search',
        'prior art in the specification',
        'prior art search',
        'patent paragraph citation',
    ],
    content: Content,
};
