import Link from 'next/link';
import type { BlogPost } from './types';

function Content() {
    return (
        <>
            <p>
                Most prior art that gets missed was never hidden. It was described in different words.
                The applicant who searched for a hose never found the reference that claimed a flexible
                fluid conduit, and the team that searched for aspirin never saw the patent that only
                ever said acetylsalicylic acid. An examiner with a broader vocabulary finds it in the
                first office action, and the claims you spent months drafting are rejected over art
                that was publicly available all along.
            </p>
            <p>
                A well-built Boolean query is the cheapest protection against that outcome. This guide
                sets out a working method for patent search query design: breaking the invention into
                concepts, writing synonyms for each, using NOT and proximity with care, turning a claim
                into a query, and recording the search so it can be repeated. Operator syntax differs
                between search engines, so check the documentation of the tool you use before you rely
                on any particular symbol.
            </p>

            <h2>Why Keyword Searches Miss Prior Art</h2>
            <p>
                A single keyword assumes that every relevant document uses the same word you do. Patent
                documents rarely cooperate, for four reasons:
            </p>
            <ul>
                <li>
                    <strong>Drafters write at a level of abstraction.</strong> A screw becomes a fastener,
                    a phone becomes a communication device, and a hose becomes a fluid conduit, because
                    broader language supports broader claims.
                </li>
                <li>
                    <strong>Drugs and chemicals have many names.</strong> The same compound can appear
                    under its nonproprietary name, a brand name, a chemical name, an abbreviation or a
                    development code, often in the same family of documents.
                </li>
                <li>
                    <strong>Spelling and form vary.</strong> Sulfur and sulphur, aluminum and aluminium,
                    hyphenated and closed compounds, singular and plural.
                </li>
                <li>
                    <strong>Translations choose their own words.</strong> Machine translations of Chinese,
                    Japanese and Korean publications often render a technical term differently from the
                    word a native English drafter would pick.
                </li>
            </ul>
            <p>
                Adding more keywords does not fix this. Each extra word joined with AND makes the
                result set smaller, so a search can look precise while quietly excluding the closest
                reference.
            </p>

            <h2>Break the Invention Into Concepts Before You Write a Query</h2>
            <p>
                Start on paper, not in the search box. Write down the features that make the
                invention what it is, then group them into concepts: the distinct ideas that a
                relevant reference would have to disclose. A fixed-dose analgesic tablet might break
                down into three concepts: the first active ingredient, the second active ingredient,
                and caffeine as an adjuvant. Its ratio and coating are details you will check in the
                documents you find, not concepts you need to search on the first pass.
            </p>
            <p>
                For each concept, list the ways a document could express it: synonyms, narrower terms,
                broader terms, and the function the feature performs. The list for each concept is
                usually longer than you expect, and it is the part of the search that most improves
                recall.
            </p>

            <h3>OR inside a concept, AND between concepts</h3>
            <p>
                The basic structure of a patent search query follows from that grouping. Terms that
                express the same concept are joined with OR, so any one of them counts. The concepts
                are joined with AND, so a result has to disclose each idea:
            </p>
            <p>
                <code>(aspirin OR &quot;acetylsalicylic acid&quot; OR ASA) AND caffeine AND (acetaminophen OR paracetamol)</code>
            </p>
            <p>
                Always put each concept in parentheses. Search engines apply operator precedence
                differently, and a query that relies on the default order can mean something other
                than what you wrote. Start with the two or three concepts that define the invention,
                review what comes back, and add a concept only when the results are too broad to read.
            </p>

            <h3>Phrases and truncation</h3>
            <p>
                Quotation marks keep a multi-word term together, so <code>&quot;acetylsalicylic acid&quot;</code>
                {' '}does not match every document that mentions acid. Truncation catches word endings:
                in the USPTO&apos;s Patent Public Search, <code>$</code> is an unlimited truncation
                operator and <code>$n</code> limits the number of characters, so <code>comput$3</code>
                {' '}reaches computer and computed without matching every longer word. A short stem with
                unlimited truncation matches far more terms than intended, and Patent Public Search will
                not run a query in which a single term matches more than 20,000 hits.
            </p>

            <h2>Use NOT Sparingly and Proximity Deliberately</h2>
            <p>
                NOT removes every document that contains the excluded word anywhere in the searched
                text. That is a blunt instrument. A search for a human analgesic that excludes
                veterinary will also drop the patent that describes your exact formulation and adds,
                in one sentence of its description, that it is suitable for veterinary use. Before
                reaching for NOT, try narrowing with classification, dates or another concept, and
                when you do exclude a word, check a sample of what was excluded.
            </p>
            <p>
                Proximity operators are the opposite: they make a query more precise without dropping
                relevant art. Instead of requiring two words anywhere in the document, they require
                them near each other. Patent Public Search, for example, offers ADJ (terms within a set
                number of words, in order, in the same sentence), NEAR (within a set number of words in
                either order, in the same sentence), WITH (within a set number of sentences) and SAME
                (within a set number of paragraphs). Proximity matters most when you search full text,
                where a plain AND across a long description can match two words that appear forty
                pages apart and have nothing to do with each other.
            </p>

            <h2>Turn a Claim Into a Query</h2>
            <p>
                A draft claim is a good starting point for a search, but it is written for scope, not
                retrieval. Take a claim such as:
            </p>
            <blockquote>
                1. A pharmaceutical tablet comprising acetylsalicylic acid, acetaminophen and
                caffeine, wherein the weight ratio of acetylsalicylic acid to caffeine is from 3:1 to
                5:1.
            </blockquote>
            <p>
                Strip the claim number and the drafting words that carry legal meaning but no
                technical content: comprising, wherein, said, plurality, and the like. What remains
                are the subject words: pharmaceutical, tablet, acetylsalicylic acid, acetaminophen,
                caffeine, weight ratio. Group them into concepts, add the synonyms from your concept
                list, and you have a query that reads on the substance of the claim rather than on
                its phrasing. Numeric limitations such as the ratio are rarely searchable as text,
                because documents express them in too many formats; search the concepts, then read
                the ranges in the documents you find.
            </p>

            <h2>Choose the Field to Match the Question</h2>
            <p>
                Where you search matters as much as what you search for. Each field answers a
                different question:
            </p>
            <ul>
                <li>
                    <strong>Title and abstract</strong> gives precise, readable results with lower
                    recall. US rules ask for an abstract of preferably no more than 150 words, so it
                    captures the gist of a disclosure, not its detail.
                </li>
                <li>
                    <strong>Claims</strong> shows what others protect. It suits landscape and
                    freedom-to-operate scoping, where the question is what is claimed rather than what
                    is disclosed.
                </li>
                <li>
                    <strong>Full text</strong> reaches the detailed description, where alternatives,
                    examples and ranges are disclosed. It has the highest recall and the most noise; our
                    guide to{' '}
                    <Link href="/blog/full-text-patent-search-description/">full-text patent search</Link>
                    {' '}covers how to read those hits.
                </li>
                <li>
                    <strong>Classification</strong> (CPC or IPC) finds documents that use none of your
                    words, because an examiner classified them by subject. Combining a class with one
                    or two concepts is often the fastest way to find art that keyword searches miss.
                </li>
            </ul>

            <h2>Record the Search So It Can Be Repeated</h2>
            <p>
                Examiners record their searches in the application file: the classes and databases
                searched, the text queries and the search history. Your own searches deserve the same
                discipline. Note each query exactly as it was run, the collection and fields searched,
                the filters applied, the date, and the number of results reviewed.
            </p>
            <p>
                A recorded search can be repeated, and repetition matters. US applications are
                generally published 18 months after the earliest filing date they claim, so a search
                run today cannot see applications filed in the last year and a half. Re-running the
                same queries before filing, and again before a continuation or a response, is how you
                catch the art that has published since. A record also tells your attorney exactly what
                was covered, which is the first question a patentability opinion has to answer.
            </p>

            <h2>How Design Your Invention Builds the Query for You</h2>
            <p>
                The{' '}
                <Link href="/patent-search/">prior art search</Link> inside our IP management
                platform is built around the method above. Its Builder turns a query into concepts:
                each row holds one idea and its synonyms, joined by OR, and the rows are joined by AND,
                up to eight concepts. You can exclude a word, or require two words to appear within
                five words of each other. With Expand synonyms on, common abbreviations are expanded
                for you, so ASA also finds acetylsalicylic acid.
            </p>
            <p>
                To start from a claim, paste it in Text mode. The search keeps the first eight subject
                words, drops claim numbers and drafting words such as comprising, wherein and
                plurality, and tells you which words it searched. Either way, the query sent is spelled
                out in full before it runs, so a colleague can check the search as easily as you built
                it. Filters for offices, classification, applicant, inventor and dates narrow a broad
                search without rebuilding it, and one result per family keeps a large family from
                flooding the list.
            </p>
            <p>
                References you save join the patent family as prior art and arrive in the prior art
                step of{' '}
                <Link href="/ai-patent-drafting/">AI patent drafting</Link>, so the draft is written
                against the art you found. Results are a research aid; a patentability or
                freedom-to-operate conclusion still needs qualified counsel.
            </p>

            <h2>Start With the Concepts, Not the Keywords</h2>
            <p>
                The quality of a prior art search is decided before the first query runs. Write the
                concepts down, give each one the vocabulary a stranger might use, keep NOT for the
                cases that need it, and record what you searched. Then run the search, read what comes
                back, and let the closest references reshape the concepts for the next pass.
            </p>
        </>
    );
}

export const post: BlogPost = {
    slug: 'boolean-patent-search-query-guide',
    title: 'Boolean Patent Search: How to Build a Prior Art Query That Finds the Art',
    shortTitle: 'Boolean Patent Search',
    description:
        'Build a Boolean patent search query that finds the closest prior art: concepts, synonyms, careful NOT and proximity, and turning a claim into a query.',
    publishedAt: '2026-12-02',
    author: { name: 'Design Your Invention Team', role: 'IP Management Specialists' },
    category: 'Patent Search',
    topic: 'patent-search',
    readingTime: '8 min read',
    keywords: [
        'boolean patent search',
        'patent search query',
        'prior art search strategy',
        'patent search operators',
        'proximity search patents',
        'claim to query',
        'prior art search',
    ],
    content: Content,
};
