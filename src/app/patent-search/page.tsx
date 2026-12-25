import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Check, FileSearch, FlaskConical, Lightbulb, Scale, Search, Sparkles, type LucideIcon } from 'lucide-react';
import { buildMetadata } from '@/lib/metadata';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { BookDemoButton } from '@/components/ui/BookDemoModal';
import { FigureFrame } from '@/components/ui/FigureFrame';
import { HeroAmbience } from '@/components/ui/HeroAmbience';
import { FadeIn } from '@/components/motion/FadeIn';
import { SectionMark } from '@/components/ui/SectionMark';
import { IndexCard } from '@/components/ui/IndexCard';
import { SubsectionNumber } from '@/components/ui/SubsectionNumber';
import { ProcessFlow } from '@/components/ui/ProcessFlow';
import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { AnimatedPatentSearch, CompoundsTrialsStill } from '@/components/ui/AnimatedPatentSearch';
import { PatentSearchHeroSvg } from '@/components/illustrations/PatentSearchHeroSvg';
import { NoveltySearchFigure } from '@/components/illustrations/NoveltySearchFigure';
import { ConceptBuilderVisual, DescriptionSearchVisual, PapersTrialsVisual, RecordTabsVisual, SearchModeMenu } from '@/components/illustrations/PatentSearchVisuals';
import { PatentSearchJsonLd } from '@/components/seo/PatentSearchJsonLd';
import { AI_DRAFTING_PAGE_URL, PATENT_SEARCH_PAGE_URL, SEARCH_APP_URL } from '@/lib/constants';
import type { FaqItem } from '@/lib/faq-data';

export const metadata: Metadata = buildMetadata({
    /* 60 characters with the site suffix and 160 in the description, so
       neither is cut short in search results. Both lead with the two terms
       the page targets: prior art search and patent search software. */
    title: 'Prior Art and Patent Search Software',
    description:
        'Prior art search software that searches patents seven ways, builds Boolean queries as concepts, reads US description text and covers papers and clinical trials.',
    path: PATENT_SEARCH_PAGE_URL,
    ogKey: 'patent-search',
});

/* Scope follows the in-app prior-art search as released and the backend
   notes behind it: description search covers US publications from 2006;
   descriptions read in place for US, EP, WO and 14 more offices; papers come
   from OpenAlex (326.7M works when loaded, stated as 320M+); trials come from
   ClinicalTrials.gov (609,551 studies, stated as 600,000+) in drug-discovery
   workspaces. Saving a trial is not released, so nothing here offers it.
   The free public search is a separate tool with its own data source; this
   page links to it from the hero, from the ribbon under the closing call to
   action, and in one answer. */

interface Item {
    title: string;
    description: string;
}

const MODE_POINTS = [
    'Title and abstract by default, the claims when the wording matters',
    'Publication numbers in any format, cleaned up for you',
    'Synonyms expanded for common abbreviations',
    'One result per family when a family floods the list',
    'Offices, classes, parties and dates to narrow any search',
];

const MODE_METRICS: [string, string][] = [
    ['7', 'search modes'],
    ['100+', 'authorities'],
    ['3', 'search options'],
];

const FILTER_GROUPS: { label: string; items: string[] }[] = [
    { label: 'Scope', items: ['Offices', 'Application', 'Granted', 'Utility model'] },
    { label: 'Classification and parties', items: ['IPC class', 'CPC class', 'Applicant', 'Inventor'] },
    { label: 'Dates', items: ['Publication date', 'Priority date'] },
    { label: 'Options', items: ['One result per family', 'Expand synonyms', 'Search full text (US)'] },
];

const BUILDER_RULES: Item[] = [
    {
        title: 'One row, one idea',
        description: 'Put a term and its synonyms in the same row. Terms in a row are joined by OR, so "acetylsalicylic acid", aspirin and ASA count as one concept.',
    },
    {
        title: 'Rows narrow the search',
        description: 'Rows are joined by AND, up to eight concepts, so every result has to match each idea.',
    },
    {
        title: 'Synonyms expanded for you',
        description: 'With Expand synonyms on, common abbreviations are expanded as well, so ASA also finds acetylsalicylic acid.',
    },
    {
        title: 'Exclude and Near',
        description: 'Drop results that contain a word, or require two words to appear within five words of each other.',
    },
    {
        title: 'Or paste a claim',
        description: 'Paste a claim, an abstract or a paragraph. The search keeps the first eight subject words, drops claim numbers and drafting words such as comprising and wherein, and tells you what it searched.',
    },
    {
        title: 'Read the query before it runs',
        description: 'The query sent is spelled out in full, every OR, AND and NOT, so a colleague can check the search as easily as you built it.',
    },
];

const FULL_TEXT_POINTS: Item[] = [
    {
        title: 'The passage behind each hit',
        description: 'Every result quotes the description passage that matched, with your terms highlighted and counted across the whole document.',
    },
    {
        title: 'Read it in place',
        description: 'A result opens on its Description tab at the matched passage. Descriptions read in place for US publications from 2006 and for EP, WO and 14 more offices.',
    },
    {
        title: 'Runs in the background',
        description: 'A full-text search usually takes one to three minutes, so keep working while it runs. Each workspace has a monthly allowance.',
    },
    {
        title: 'The original, one click away',
        description: 'Tables, chemical structures and drawings are not shown in the text, so every description links to the original document.',
    },
];

const CHEMISTRY: Item[] = [
    {
        title: 'Search by Compound',
        description: 'Choose the Compound mode to find patents that disclose a named molecule, then open any of them on its Compounds tab.',
    },
    {
        title: 'Disclosed Compounds',
        description: 'Each compound in a patent is shown with its 2D structure, identifiers, formula and molecular weight, and where it appears in the claims and description.',
    },
    {
        title: 'Linked Clinical Trials',
        description: 'The Clinical Trials tab lists registered trials of the disclosed compounds, with phase, status, sponsor and conditions, beside the patent.',
    },
];

const PAPER_POINTS = [
    'Titles and authors by default, with abstracts on request',
    'Filter by years, type and open access, and include or leave out retracted works',
    'A DOI or a PubMed id goes straight to the paper',
    'Save a paper to the patent family as non-patent prior art',
];

const TRIAL_POINTS = [
    '600,000+ registered studies from ClinicalTrials.gov',
    'Filter by phase, status and first posted date',
    'An NCT number goes straight to the study',
    'Sponsor, conditions, interventions, enrolment and dates on every record',
];

const NOVELTY_STEPS: Item[] = [
    {
        title: 'Features from the brief',
        description: 'The invention brief becomes numbered features, F1 to F8, the same ones your attorney reviews.',
    },
    {
        title: 'A search built for you',
        description: 'Queries are written from each feature, run across the global patent corpus, and ranked against the whole invention.',
    },
    {
        title: 'Read feature by feature',
        description: 'The strongest candidates are read in their abstracts and claims, and every finding quotes the passage it rests on.',
    },
    {
        title: 'Dated against your priority',
        description: 'Each reference is placed against your priority date, including art filed earlier and published later.',
    },
];

const NOVELTY_AFTER: Item[] = [
    {
        title: 'Your references, read the same way',
        description: 'List up to 25 patents you already hold. They are read against the same features, beside the search results.',
    },
    {
        title: 'Carried into AI drafting',
        description: "Save a reference to the family and its findings travel with it into the drafting wizard's prior art step.",
    },
];

const WORKFLOW: Item[] = [
    {
        title: 'Saved to the Patent Family',
        description: 'Save a patent from the results or from any tab of its record. It joins the family with a relevance score, beside the family’s other references.',
    },
    {
        title: 'Papers as Prior Art',
        description: 'A paper you find is saved to the same family as non-patent prior art, so patents and literature sit in one reference list.',
    },
    {
        title: 'Carried Into Drafting',
        description: 'Saved references arrive in the AI drafting prior art step, with any novelty findings still mapped to the invention’s features.',
    },
    {
        title: 'On the Record',
        description: 'Every save is written to an append-only audit trail, inside your workspace’s tenant-scoped access controls.',
    },
];

const USE_CASES: (Item & { icon: LucideIcon })[] = [
    {
        icon: Search,
        title: 'IP Analysts',
        description: 'Run prior-art, patentability and landscape searches across patents, papers and clinical trials, with the matched passage on every full-text hit.',
    },
    {
        icon: Scale,
        title: 'Patent Attorneys',
        description: 'Paste a claim to find what reads on it, read the description in place, and save the references the draft will cite to the family.',
    },
    {
        icon: FlaskConical,
        title: 'Pharma R&D Teams',
        description: 'Search by compound, then follow the disclosed molecules to the trials that test them, beside the patent.',
    },
    {
        icon: Lightbulb,
        title: 'Startup Founders',
        description: 'Check the white space before investing in development, and run a novelty search on the invention brief before paying for a draft.',
    },
];

const PATENT_SEARCH_FAQ: FaqItem[] = [
    {
        question: 'What can I search with the prior art search?',
        answer:
            'Patents, scientific papers and, in drug-discovery workspaces, clinical trials, each on its own tab of the same search screen. Patents can be searched seven ways: title and abstract, title, abstract and claims, claims, inventor, applicant, publication number, and compound. Patents and papers you find can be saved to a patent family as prior art.',
    },
    {
        question: 'Which patent offices are covered?',
        answer:
            'Prior-art search covers 100+ patent authorities, and the Offices filter narrows any search to the ones you choose. Claims, legal status, citations and family are shown where the source provides them, so coverage varies by office and by publication delay. Full-text description search covers US publications from 2006.',
    },
    {
        question: 'Can I build Boolean queries?',
        answer:
            'Yes. The Builder turns a query into concepts: each row holds one idea and its synonyms, joined by OR, and the rows are joined by AND, up to eight concepts. You can exclude a word or require two words within five words of each other, and the exact query is shown before it runs. With Expand synonyms on, common abbreviations are expanded for you.',
    },
    {
        question: 'Can I paste a claim into the search?',
        answer:
            'Yes. Paste a claim, an abstract or a paragraph, and the search keeps the first eight subject words, dropping claim numbers and drafting words such as comprising, wherein and plurality. It tells you which words it searched.',
    },
    {
        question: 'Can I search the full description text of a patent?',
        answer:
            'Yes, for US publications from 2006. Turn on Search full text (US) and the search reads the description as well as the title, abstract and claims, then shows the passage that matched on each result. It runs in the background, usually for one to three minutes, and each workspace has a monthly allowance.',
    },
    {
        question: 'Can I read a patent description without leaving the app?',
        answer:
            'Yes. A result opens on a Description tab, and from a full-text result it opens at the matched passage with your terms highlighted. Descriptions are available for US publications from 2006 and for EP, WO and 14 other offices. The tab shows the text; tables, chemical structures and drawings are not shown there, so each description links to the original document.',
    },
    {
        question: 'What is on a patent record?',
        answer:
            'Seven tabs: Overview, Claims, Description, Citations, Similar patents, Compounds and Clinical Trials. The record can be saved as prior art from any tab, and it links out to the patent at USPTO, Google Patents, WIPO and Espacenet. What each tab holds depends on what the source provides for that publication.',
    },
    {
        question: 'Does the platform search scientific papers and clinical trials?',
        answer:
            'Yes. The prior-art search has a tab for scientific papers (320M+ scholarly works from OpenAlex) and, for drug-discovery workspaces, a tab for clinical trials (600,000+ studies from ClinicalTrials.gov). Type a DOI, a PMID or an NCT number to go straight to that record. A paper you find can be saved to a patent family as non-patent prior art.',
    },
    {
        question: 'Can I search patents by chemical compound?',
        answer:
            'Yes. The Compound mode finds patents that disclose a named compound, and a patent’s Compounds tab shows each disclosed compound with its 2D structure and identifiers. Compound detection and patent-to-trial links are automated, so confirm them against the original patent and trial records before relying on them.',
    },
    {
        question: 'How does the automated novelty search work?',
        answer:
            "The novelty search starts from a patent family's invention brief rather than a query. The brief is broken into numbered features, a search is built from those features and run across the global patent corpus, and the strongest candidates are read against every feature in their abstracts and claims. Each finding is marked found, partially found, or not found in the reviewed text, with the quoted passage it rests on, and each reference is dated against your priority date. Your team marks what is relevant and saves it to the family.",
    },
    {
        question: 'Can I add references I already have to a novelty search?',
        answer:
            "Yes. List up to 25 patent publications you already hold, and they are read against the same features as the search results. References you save keep their findings, so they arrive in the AI drafting prior art step already mapped to the invention's features.",
    },
    {
        question: 'Can this support freedom-to-operate or competitive-landscape research?',
        answer:
            'It is well suited to scoping that work: applicant and inventor search, description text, compounds and the linked trial landscape make a first pass fast. Results are a research aid, not a legal opinion. A freedom-to-operate conclusion requires qualified counsel and an appropriately scoped search, including sources and jurisdictions the search may not cover.',
    },
    {
        question: 'Is my search activity private?',
        answer:
            'Searches run inside your workspace, under its tenant-scoped access controls. Saved references belong to the patent family they are saved to, and each save is recorded in an append-only audit trail.',
    },
    {
        question: 'Is there a free version?',
        answer:
            'Yes, a separate free public patent search covers 120M+ patent records from 100+ patent authorities with no account. It uses its own data source, so its results can differ from the prior-art search inside the platform, which adds the Builder, description search, papers, trials and saving to the family.',
    },
];

export default function PatentSearchPage() {
    return (
        <main id="main-content" className="min-w-0 overflow-x-hidden">
            {/* ── Hero ── */}
            <section className="relative overflow-hidden bg-page-bg-alt pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-40 lg:pb-20">
                <HeroAmbience edge="bottom" />
                <Container className="relative z-10">
                    <nav aria-label="Breadcrumb" className="mb-8 lg:mb-10">
                        <ol className="flex items-center gap-2 text-sm text-text-muted">
                            <li><Link href="/" className="transition-colors hover:text-primary">Home</Link></li>
                            <li aria-hidden="true">/</li>
                            <li className="font-medium text-text-primary">Patent Search</li>
                        </ol>
                    </nav>
                    <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(430px,1.05fr)] lg:gap-8 xl:gap-12">
                        <div className="relative z-10 max-w-3xl lg:max-w-[640px]">
                            <SectionMark numbered={false}>Prior Art Search</SectionMark>
                            <h1 className="mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-text-primary sm:text-4xl md:text-5xl lg:text-[3.5rem]">
                                Prior Art Search Across Patents, Papers and <span className="accent-amend text-primary">Clinical Trials</span>
                            </h1>
                            <p className="mt-5 text-base leading-relaxed text-text-secondary sm:mt-6 sm:text-lg">
                                Patent search software built into your IP workflow. Search patents seven ways, build Boolean
                                queries as concepts, and search inside the description text of US patents. Read every
                                record in place, then save the references that matter straight to the patent family.
                            </p>
                            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                                <BookDemoButton topic="prior art search" size="lg" className="justify-center">Book a Demo</BookDemoButton>
                                <Button href={SEARCH_APP_URL} newTab hideExternalGlyph variant="outline" size="lg" className="justify-center whitespace-nowrap">
                                    <FileSearch className="h-5 w-5" aria-hidden="true" />
                                    Try Patent Search Free
                                </Button>
                            </div>
                        </div>
                        <div className="pointer-events-none hidden md:flex md:w-full md:justify-center lg:justify-end">
                            <PatentSearchHeroSvg />
                        </div>
                    </div>
                </Container>

                {/* Product walkthrough: basic and Boolean search, full-text description hits, every tab of one patent record, then papers and trials. */}
                <Container className="figure-group relative z-10 mt-12 sm:mt-16">
                    <FigureFrame className="p-3 sm:p-6 lg:p-8">
                        <AnimatedPatentSearch />
                    </FigureFrame>
                </Container>
                <Container className="relative z-10 mt-8 sm:mt-10">
                    <FadeIn delay={0.1}>
                        <p className="text-center text-sm italic leading-relaxed text-slate-600 [font-family:var(--font-body)]">
                            One search inside the platform: query, description hit, patent record, then papers and trials
                        </p>
                    </FadeIn>
                </Container>
            </section>

            {/* ── Search modes and filters ── */}
            <section id="search-modes" className="relative scroll-mt-24 overflow-hidden bg-page-bg-alt py-20 sm:py-24 lg:py-28">
                <HeroAmbience edge="top" />
                <Container className="relative z-10">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-stretch lg:gap-14">
                        <FadeIn className="min-w-0 lg:h-full">
                            <div className="flex h-full flex-col lg:pb-16">
                                <SectionMark>Patent Search</SectionMark>
                                <h2 className="mt-5 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl">
                                    Seven Ways Into the <span className="accent-amend">Patent Record</span>
                                </h2>
                                <p className="mt-4 text-lg leading-relaxed text-text-secondary">
                                    Start broad with title and abstract, add the claims when the wording matters, or go
                                    straight to an inventor, an applicant, a publication number or a compound. Search
                                    100+ patent authorities from one search bar.
                                </p>
                                <ul className="mt-6 mb-10 space-y-3.5">
                                    {MODE_POINTS.map(point => (
                                        <li key={point} className="group flex items-start gap-3 text-sm leading-relaxed text-text-secondary transition-colors duration-300 hover:text-text-primary">
                                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/[0.08] text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white"><Check className="h-3 w-3" aria-hidden="true" /></span>
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                                {/* Closes the column level with the mode menu beside it. */}
                                <div className="rounded-2xl border border-card-border bg-white p-6 shadow-sm sm:p-7 transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md lg:mt-auto motion-reduce:hover:translate-y-0">
                                    <p className="text-base leading-none tracking-[0.04em] text-navy-light [font-family:var(--font-body)] [font-variant-caps:all-small-caps]">Number lookup</p>
                                    <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                                        <span className="rounded-md border border-card-border bg-page-bg-alt px-2 py-1 text-text-secondary [font-family:var(--font-mono)]">US 2022/0024387 A1</span>
                                        <ArrowRight className="h-4 w-4 text-primary/60" aria-hidden="true" />
                                        <span className="rounded-md border border-primary/20 bg-primary/[0.05] px-2 py-1 font-semibold text-primary [font-family:var(--font-mono)]">US20220024387A1</span>
                                    </p>
                                    <p className="mt-3 text-[13px] leading-relaxed text-text-secondary">
                                        Type a number the way it appears on a letter or an office action. Spaces, slashes and kind codes are cleaned up before the lookup.
                                    </p>
                                    <dl className="mt-5 grid grid-cols-3 divide-x divide-card-border border-t border-card-border pt-4 text-center">
                                        {MODE_METRICS.map(([value, label]) => (
                                            <div key={label} className="flex flex-col-reverse px-2">
                                                <dt className="mt-1 text-sm leading-tight tracking-[0.04em] text-text-secondary [font-family:var(--font-body)] [font-variant-caps:all-small-caps]">{label}</dt>
                                                <dd className="text-xl font-bold text-text-primary [font-family:var(--font-display)]">{value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </div>
                        </FadeIn>
                        <FadeIn delay={0.08} className="min-w-0 lg:h-full">
                            <SearchModeMenu className="h-full" />
                        </FadeIn>
                    </div>

                    <FadeIn delay={0.12}>
                        <div className="mt-12 rounded-2xl border border-card-border bg-white p-5 shadow-sm sm:p-6 lg:p-7">
                            <div className="grid gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10">
                                <div>
                                    <h3 className="text-lg font-semibold leading-snug text-text-primary">Narrow Without Starting Over</h3>
                                    <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
                                        Filters and options sit beside every search, so a broad query narrows in place.
                                    </p>
                                </div>
                                <dl className="flex flex-col gap-4 lg:border-l lg:border-card-border lg:pl-10">
                                    {FILTER_GROUPS.map(group => (
                                        <FilterGroup key={group.label} label={group.label} items={group.items} />
                                    ))}
                                </dl>
                            </div>
                        </div>
                    </FadeIn>
                </Container>
            </section>

            {/* ── Concept builder ── */}
            <section id="builder" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
                <Container>
                    <SectionIntro eyebrow="Concept Builder" title="Boolean Patent Search Without Writing Boolean" highlight="Without Writing Boolean">
                        Each row is one idea with its own synonyms. The builder writes the Boolean for you, so the search
                        reads the way you think about the invention, not the way a query language wants it.
                    </SectionIntro>
                    <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-stretch lg:gap-14">
                        <ol className="flex flex-col gap-6 lg:justify-between lg:gap-4 lg:pb-16">
                            {BUILDER_RULES.map(({ title, description }, i) => (
                                <li key={title}>
                                    <FadeIn delay={i * 0.06} className="hover-changebar group flex gap-4">
                                        <SubsectionNumber size="sm" className="changebar-shift mt-0.5 w-9 shrink-0" />
                                        <div>
                                            <h3 className="text-base font-semibold text-text-primary transition-colors duration-300 group-hover:text-primary">{title}</h3>
                                            <p className="mt-1 text-sm leading-relaxed text-text-secondary">{description}</p>
                                        </div>
                                    </FadeIn>
                                </li>
                            ))}
                        </ol>
                        <FadeIn delay={0.1} className="relative lg:h-full">
                            <div aria-hidden="true" className="pointer-events-none absolute -inset-6 drafting-dots" />
                            <ConceptBuilderVisual className="relative h-full" />
                        </FadeIn>
                    </div>
                </Container>
            </section>

            {/* ── Full-text description search ── */}
            <section id="full-text" className="scroll-mt-24 bg-page-bg-alt py-20 sm:py-24 lg:py-28">
                <Container>
                    <SectionIntro eyebrow="Full-Text Description Search" title="Search Inside the Description, Not Just the Abstract" highlight="Inside the Description">
                        Much of the art sits in the detailed description, where the title and abstract never mention it.
                        Turn on Search full text (US) and the search reads the description text of US publications from
                        2006, then shows the passage that matched on every result.
                    </SectionIntro>
                    <FadeIn delay={0.05}><div className="mt-10 lg:mt-12"><DescriptionSearchVisual /></div></FadeIn>
                    <div className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
                        {FULL_TEXT_POINTS.map(({ title, description }, i) => (
                            <FadeIn key={title} delay={i * 0.06}>
                                <div className="hover-changebar group -m-3 flex gap-3 rounded-xl p-3 transition-colors duration-300 hover:bg-white">
                                    <SubsectionNumber size="sm" className="changebar-shift mt-0.5 w-9 shrink-0" />
                                    <div>
                                        <h3 className="text-sm font-semibold text-text-primary transition-colors duration-300 group-hover:text-primary">{title}</h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{description}</p>
                                    </div>
                                </div>
                            </FadeIn>
                        ))}
                    </div>
                    <FadeIn delay={0.1}>
                        <div className="hover-crop group mt-10 flex items-start gap-3 rounded-2xl border border-card-border bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-primary/25 hover:shadow-md">
                            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
                            <p className="text-sm leading-relaxed text-text-secondary">
                                <span className="font-semibold text-text-primary">When results run thin, the search says what to try next.</span>{' '}
                                A search that finds few results points you to the next step: add synonyms in the builder, or search the description text.
                            </p>
                        </div>
                    </FadeIn>
                </Container>
            </section>

            {/* ── The patent record ── */}
            <section id="record" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
                <Container>
                    <SectionIntro eyebrow="The Patent Record" title="Every Patent, Read in One Record">
                        Open any result and its bibliography, claims, description, citations, similar patents, compounds and
                        clinical trials sit on tabs of the same record. Save it as prior art from any tab, or open the original
                        at the patent office.
                    </SectionIntro>
                    <FadeIn delay={0.05}><div className="mt-10 lg:mt-12"><RecordTabsVisual /></div></FadeIn>

                    {/* The chemistry layer on the record, for pharma and biotech work. */}
                    <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:mt-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
                        <FadeIn>
                            <div>
                                <p className="text-base leading-none tracking-[0.04em] text-navy-light [font-family:var(--font-body)] [font-variant-caps:all-small-caps]">For pharma and biotech</p>
                                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">From Molecule to Clinic, Beside the Patent</h3>
                                <p className="mt-3 text-base leading-relaxed text-text-secondary">
                                    Pharma patents carry a layer of chemistry and clinical context that a title and abstract never
                                    show: the compounds they disclose, and the trials that test them.
                                </p>
                                <p className="mt-4 text-sm leading-relaxed text-text-muted">
                                    Compound detection and patent-to-trial links are automated. Confirm them against the original
                                    patent and trial records before relying on them.
                                </p>
                            </div>
                        </FadeIn>
                        <FadeIn delay={0.08} className="figure-group min-w-0">
                            <CompoundsTrialsStill />
                        </FadeIn>
                    </div>
                    <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-8 lg:mt-14 lg:grid-cols-3">
                        {CHEMISTRY.map((item, i) => (
                            <FadeIn key={item.title} delay={i * 0.08} className="h-full">
                                <IndexCard {...item} />
                            </FadeIn>
                        ))}
                    </div>
                </Container>
            </section>

            {/* ── Papers and trials ── */}
            <section id="papers-and-trials" className="scroll-mt-24 bg-page-bg-alt py-20 sm:py-24 lg:py-28">
                <Container>
                    <SectionIntro eyebrow="Beyond Patents" title="Papers and Clinical Trials From the Same Search" highlight="From the Same Search">
                        Prior art is not only patents. Switch to Papers to search 320M+ scholarly works from OpenAlex, or to
                        Trials for registered studies from ClinicalTrials.gov in drug-discovery workspaces, without leaving the
                        search screen.
                    </SectionIntro>
                    <FadeIn delay={0.05}><div className="mt-10 lg:mt-12"><PapersTrialsVisual /></div></FadeIn>
                    <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-2 lg:gap-12">
                        <FadeIn><CheckList icon={BookOpen} title="Non-Patent Literature Search" items={PAPER_POINTS} /></FadeIn>
                        <FadeIn delay={0.06}><CheckList icon={FlaskConical} title="Clinical Trial Search" note="In drug-discovery workspaces" items={TRIAL_POINTS} /></FadeIn>
                    </div>
                </Container>
            </section>

            {/* ── Novelty search ── */}
            <section id="novelty-search" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
                <Container>
                    <SectionIntro eyebrow="Novelty Search" title="Automated Novelty Search, From Your Invention Brief" highlight="From Your Invention Brief">
                        Start from the invention brief instead of a query. The novelty search builds its own search from the
                        invention&apos;s features, ranks candidates from the global patent corpus, and reads the strongest ones
                        against every feature, with the quoted passage behind each finding.
                    </SectionIntro>

                    <ProcessFlow label="How the novelty search runs" steps={NOVELTY_STEPS} className="mt-10 lg:mt-12" />

                    <FadeIn delay={0.08}>
                        <div className="figure-group relative mt-8 lg:mt-10">
                            <div aria-hidden="true" className="pointer-events-none absolute -inset-6 drafting-dots" />
                            <NoveltySearchFigure className="relative" />
                        </div>
                    </FadeIn>

                    <div className="mt-12 grid grid-cols-1 items-end gap-x-10 gap-y-2 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_auto]">
                        <FadeIn>
                            <ol className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
                                {NOVELTY_AFTER.map(item => (
                                    <li key={item.title} className="hover-changebar group py-4">
                                        <h3 className="text-base font-semibold text-text-primary transition-colors duration-300 group-hover:text-primary">{item.title}</h3>
                                        <p className="mt-1 text-sm leading-relaxed text-text-secondary">{item.description}</p>
                                    </li>
                                ))}
                            </ol>
                        </FadeIn>
                        <FadeIn delay={0.06} className="pb-5">
                            <Link href={AI_DRAFTING_PAGE_URL} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-dark">
                                See how findings feed AI drafting
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </FadeIn>
                    </div>
                </Container>
            </section>

            {/* ── Into the workflow ── */}
            <section id="workflow" className="scroll-mt-24 bg-navy py-20 sm:py-24 lg:py-28">
                <Container>
                    <SectionIntro eyebrow="Into the Workflow" title="From the Search Straight to the Patent Family" dark>
                        A search that ends in a spreadsheet has to be retyped. Here, what you save becomes part of the
                        family&apos;s record, ready for review and for the draft.
                    </SectionIntro>
                    <div className="mt-12 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
                        {WORKFLOW.map((item, i) => (
                            <FadeIn key={item.title} delay={i * 0.06} className="h-full">
                                <IndexCard {...item} dark />
                            </FadeIn>
                        ))}
                    </div>
                </Container>
            </section>

            {/* ── Use cases ── */}
            <section className="bg-page-bg-alt py-20 sm:py-24 lg:py-28">
                <Container>
                    <FadeIn>
                        <div className="mx-auto max-w-2xl text-center">
                            <SectionMark className="justify-center">Use cases</SectionMark>
                            <h2 className="mt-5 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl">
                                Built for Patent, R&amp;D and Biotech Teams
                            </h2>
                            <p className="mt-4 text-lg leading-relaxed text-text-secondary">
                                One search for the people who turn the prior art into decisions.
                            </p>
                        </div>
                    </FadeIn>
                    <FadeIn delay={0.06}>
                        <UseCaseCards items={USE_CASES} className="mx-auto mt-12 max-w-5xl lg:mt-16" />
                    </FadeIn>
                </Container>
            </section>

            {/* ── FAQ ── */}
            <section id="faq" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
                <Container>
                    <FadeIn>
                        <div className="mx-auto mb-12 max-w-2xl text-center lg:mb-16">
                            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl">Prior Art Search Questions</h2>
                            <p className="mt-4 text-lg leading-relaxed text-text-secondary">Coverage, the builder, description search, papers and trials.</p>
                        </div>
                    </FadeIn>
                    <FadeIn delay={0.1}>
                        <FaqAccordion items={PATENT_SEARCH_FAQ} initialVisible={6} />
                    </FadeIn>
                </Container>
            </section>

            {/* ── Final CTA ── */}
            <section className="py-16 sm:py-20 lg:py-24">
                <Container>
                    <div className="mx-auto max-w-2xl text-center">
                        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl lg:text-4xl">See It on Your Next Prior Art Search</h2>
                        <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">
                            Walk through the builder, description search and the patent record on an invention from your own field.
                        </p>
                        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                            <BookDemoButton topic="prior art search" size="lg" className="w-full justify-center sm:w-auto">Book a Demo</BookDemoButton>
                            <Button href={AI_DRAFTING_PAGE_URL} variant="link" size="lg" className="justify-center">
                                Explore AI Patent Drafting
                                <ArrowRight className="h-5 w-5" aria-hidden="true" />
                            </Button>
                        </div>
                    </div>

                    {/* The one mention of the free public tool, as a ribbon under the closing call to action. */}
                    <FadeIn delay={0.1}>
                        <aside aria-label="Free public patent search" className="hover-crop group mx-auto mt-14 flex max-w-3xl flex-col gap-4 rounded-2xl border border-primary/15 bg-linear-to-br from-white via-white to-indigo-50/60 p-5 shadow-sm transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-6 motion-reduce:hover:translate-y-0">
                            <div className="flex items-start gap-3.5">
                                <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/[0.04] text-primary transition-colors duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                                    <FileSearch className="h-4.5 w-4.5" strokeWidth={1.6} />
                                </span>
                                <p className="text-sm leading-relaxed text-text-secondary">
                                    <span className="mr-2 text-base leading-none tracking-[0.04em] text-primary [font-family:var(--font-body)] [font-variant-caps:all-small-caps]">Free tool</span>
                                    Just need a quick lookup? Our free public patent search covers{' '}
                                    <span className="font-semibold text-text-primary">120M+ patent records</span> from 100+ authorities, with no account.
                                </p>
                            </div>
                            <Button href={SEARCH_APP_URL} newTab hideExternalGlyph variant="outline" size="sm" className="shrink-0 justify-center whitespace-nowrap">
                                <FileSearch className="h-4 w-4" aria-hidden="true" />
                                Try Patent Search Free
                            </Button>
                        </aside>
                    </FadeIn>
                </Container>
            </section>

            <PatentSearchJsonLd faq={PATENT_SEARCH_FAQ} />
        </main>
    );
}

/* ── Helpers ── */

/* The section heading used across the product pages. highlight (a short
   phrase of the title) takes the amendment underline. */
function SectionIntro({ eyebrow, title, highlight, children, dark = false }: { eyebrow: string; title: string; highlight?: string; children: ReactNode; dark?: boolean }) {
    const at = highlight ? title.indexOf(highlight) : -1;
    const heading = at >= 0 && highlight ? <>{title.slice(0, at)}<span className="accent-amend">{highlight}</span>{title.slice(at + highlight.length)}</> : title;
    return (
        <FadeIn>
            <div className="max-w-3xl">
                <SectionMark dark={dark}>{eyebrow}</SectionMark>
                <h2 className={`mt-5 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl ${dark ? 'text-white' : 'text-text-primary'}`}>{heading}</h2>
                <p className={`mt-4 max-w-[40rem] text-lg leading-relaxed ${dark ? 'text-text-on-dark' : 'text-text-secondary'}`}>{children}</p>
            </div>
        </FadeIn>
    );
}

/* One kind of filter: its name in small caps, then each filter as a facet
   token with the box a search sidebar ticks. On hover the token's box takes
   the tick and its edge turns indigo, the way a facet reads once applied. */
function FilterGroup({ label, items }: { label: string; items: readonly string[] }) {
    return (
        <div className="grid gap-2 sm:grid-cols-[11.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-4">
            <dt className="text-base leading-none tracking-[0.04em] text-navy-light [font-family:var(--font-body)] [font-variant-caps:all-small-caps]">
                {label}
            </dt>
            <dd>
                <ul aria-label={label} className="flex flex-wrap gap-2">
                    {items.map(item => (
                        <li
                            key={item}
                            className="group inline-flex items-center gap-2 rounded-md border border-card-border bg-page-bg-alt/70 py-1 pr-2.5 pl-2 text-[13px] text-text-primary transition-colors duration-200 hover:border-primary/35 hover:bg-white"
                        >
                            <span
                                aria-hidden="true"
                                className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border border-slate-300 bg-white text-white transition-colors duration-200 group-hover:border-primary group-hover:bg-primary"
                            >
                                <Check className="h-2.5 w-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100" strokeWidth={3} />
                            </span>
                            {item}
                        </li>
                    ))}
                </ul>
            </dd>
        </div>
    );
}

/* A titled list of what one corpus offers, ticked like the response
   checklist on the office action page. */
function CheckList({ icon: Icon, title, note, items }: { icon: LucideIcon; title: string; note?: string; items: readonly string[] }) {
    return (
        <div className="hover-crop group h-full rounded-2xl border border-card-border bg-white p-6 shadow-sm transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md sm:p-7 motion-reduce:hover:translate-y-0">
            <div className="flex items-start gap-3.5">
                <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/[0.04] text-primary transition-colors duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.6} />
                </span>
                <div>
                    <h3 className="text-lg font-semibold text-text-primary transition-colors duration-300 group-hover:text-primary"><span className="hover-sweep">{title}</span></h3>
                    {note && <p className="mt-0.5 text-sm italic text-navy-light">{note}</p>}
                </div>
            </div>
            <ul className="mt-5 space-y-3">
                {items.map(item => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-text-secondary">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/[0.08] text-primary"><Check className="h-3 w-3" aria-hidden="true" /></span>
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

/* Who the search is for: four cards, each with the reader's mark in a thin
   seal ring. On hover the card takes registration marks, the ring fills, and
   the title is underlined. */
function UseCaseCards({ items, className = '' }: { items: readonly (Item & { icon: LucideIcon })[]; className?: string }) {
    return (
        <ul className={`grid grid-cols-1 gap-5 md:grid-cols-2 ${className}`}>
            {items.map(({ icon: Icon, title, description }) => (
                <li key={title}>
                    <article className="hover-crop group flex h-full gap-4 rounded-xl border border-card-border bg-white p-5 shadow-sm transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md sm:p-6 motion-reduce:hover:translate-y-0">
                        <span
                            aria-hidden="true"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/25 text-primary transition-colors duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white"
                        >
                            <Icon className="h-4.5 w-4.5" strokeWidth={1.6} />
                        </span>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-text-primary transition-colors duration-300 group-hover:text-primary">
                                <span className="hover-sweep">{title}</span>
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{description}</p>
                        </div>
                    </article>
                </li>
            ))}
        </ul>
    );
}
