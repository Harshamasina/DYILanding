'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Bell,
    BookOpen,
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Clock3,
    ExternalLink,
    FileClock,
    FileText,
    Folder,
    Globe2,
    History,
    Import,
    Info,
    LayoutDashboard,
    Pill as PillIcon,
    Plus,
    Search,
    Settings,
    ShieldCheck,
    User,
    XCircle,
} from 'lucide-react';
import { BrowserMockupChrome } from './BrowserMockupChrome';

/* ── Animated patent search walkthrough (patent search page hero) ──
   One matter (a fixed-dose aspirin, acetaminophen and caffeine tablet)
   followed through the in-app Prior Art Search, on a 30s loop:
     basic search      0.0s   filters and tips, typed query, skeleton, ranked results
     boolean builder   4.9s   concepts joined by AND, OR synonyms, NOT exclude, full text on
     description job   8.5s   "Searching US descriptions" with skeleton results
     full-text hits   10.3s   matched passages with hit counts, then Read
     patent record    12.4s   Description at the passage, Overview, Claims (scrolls), Citations, Compounds (scrolls), Clinical Trials
     papers           22.9s   skeleton, paper cards, Save to family
     trials           25.6s   skeleton, trial cards
     fadeout 28.6s, reset 29.3s, loop 30.0s.
   The background job is shortened from its real one to three minutes, so
   the card keeps its "can take up to three minutes" line.
   Every record is illustrative. Numbers follow the real publication, NCT
   and DOI formats so the screens read like a working search, but the
   titles, applicants, inventors, papers, trials and sponsors are invented,
   and the DOIs use Crossref's 10.5555 test prefix. The compounds are real,
   and each name, formula and InChIKey belongs to the same molecule. Labels
   follow the app's own screens. */

const EASE = [0.21, 0.47, 0.32, 0.98] as const;
const MOCKUP_HEIGHT = 'h-[560px] sm:h-[640px] lg:h-[720px]';
const RECORD = 'DEMO-PAS-042';
const MONO = '[font-family:var(--font-dashboard-mono)]';

const QUERY = 'aspirin caffeine tablet';
const TYPE_START = 500;
const TYPE_SPEED = 50;

type Scene = 'basic' | 'builder' | 'job' | 'matches' | 'detail' | 'papers' | 'trials' | 'fadeout' | 'idle';
type VisibleScene = Exclude<Scene, 'fadeout' | 'idle'>;
interface Frame {
    scene: Scene;
    step: number;
}

/* [ms, scene, step]. A step is a beat inside a scene. */
const TIMELINE: [number, Scene, number][] = [
    [1900, 'basic', 1],
    [2200, 'basic', 2],
    [3000, 'basic', 3],
    [4900, 'builder', 0],
    [5400, 'builder', 1],
    [5900, 'builder', 2],
    [6400, 'builder', 3],
    [7000, 'builder', 4],
    [7500, 'builder', 5],
    [8200, 'builder', 6],
    [8500, 'job', 0],
    [9100, 'job', 1],
    [9700, 'job', 2],
    [10300, 'matches', 0],
    [11900, 'matches', 1],
    [12400, 'detail', 0],
    [13000, 'detail', 1],
    [13500, 'detail', 2],
    [15000, 'detail', 3],
    [16500, 'detail', 4],
    [18300, 'detail', 5],
    [19300, 'detail', 6],
    [21300, 'detail', 7],
    [22900, 'papers', 0],
    [23500, 'papers', 1],
    [24700, 'papers', 2],
    [25600, 'trials', 0],
    [26200, 'trials', 1],
    [28600, 'fadeout', 0],
    [29300, 'idle', 0],
];
const T_LOOP = 30000;
const STATIC_FRAME: Frame = { scene: 'matches', step: 0 };

type Corpus = 'Patents' | 'Papers' | 'Trials';
const DETAIL_TABS = ['Overview', 'Claims', 'Description', 'Citations', 'Similar patents', 'Compounds', 'Clinical Trials'] as const;
type DetailTab = (typeof DETAIL_TABS)[number];

function tabForStep(step: number): DetailTab {
    if (step <= 2) return 'Description';
    if (step === 3) return 'Overview';
    if (step === 4) return 'Claims';
    if (step === 5) return 'Citations';
    if (step === 6) return 'Compounds';
    return 'Clinical Trials';
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Data (illustrative records)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

type Passage = { text: string; hit?: boolean }[];

interface PatentResult {
    number: string;
    office: string;
    type: 'Application' | 'Granted';
    kind: string;
    title: Passage;
    applicant: string;
    inventors: string;
    published: string;
    filed: string;
    priority: string;
    citedBy: number;
    family: string;
    compounds: number;
    ipc: string[];
    ipcMore: number;
    cpc: string[];
    cpcMore: number;
    why: string[];
    score: string;
    snippet: Passage;
}

const RESULTS: PatentResult[] = [
    {
        number: 'US20220024387A1',
        office: 'US',
        type: 'Application',
        kind: 'A1',
        title: [{ text: 'Stabilized ' }, { text: 'aspirin', hit: true }, { text: ', acetaminophen and ' }, { text: 'caffeine', hit: true }, { text: ' combination ' }, { text: 'tablet', hit: true }],
        applicant: 'NORTHSTAR PHARMA INC',
        inventors: 'REYES ANA, OKAFOR DANIEL +1 more',
        published: '2022-01-27',
        filed: '2021-07-14',
        priority: '2020-07-15',
        citedBy: 12,
        family: '7 publications in 6 offices',
        compounds: 10,
        ipc: ['A61K31/616', 'A61K31/167', 'A61K9/20'],
        ipcMore: 2,
        cpc: ['A61K31/616', 'A61K31/522', 'A61K9/2054'],
        cpcMore: 6,
        why: ['High relevance', 'Title keyword match', 'Abstract keyword match', 'Widely filed'],
        score: 'w-[94%]',
        snippet: [{ text: 'A fixed-dose analgesic ' }, { text: 'tablet', hit: true }, { text: ' combines ' }, { text: 'aspirin', hit: true }, { text: ', acetaminophen and ' }, { text: 'caffeine', hit: true }, { text: ' with an excipient system that limits hydrolysis of the aspirin during storage.' }],
    },
    {
        number: 'EP4012734B1',
        office: 'EP',
        type: 'Granted',
        kind: 'B1',
        title: [{ text: 'Bilayer ' }, { text: 'tablet', hit: true }, { text: ' separating ' }, { text: 'aspirin', hit: true }, { text: ' from acetaminophen, with ' }, { text: 'caffeine', hit: true }, { text: ' in the second layer' }],
        applicant: 'HALVERSON LABS AG',
        inventors: 'BRANDT LUKAS, SATO HARUKA +3 more',
        published: '2023-06-14',
        filed: '2021-11-02',
        priority: '2020-11-05',
        citedBy: 31,
        family: '9 publications in 7 offices',
        compounds: 3,
        ipc: ['A61K9/24', 'A61K31/616'],
        ipcMore: 1,
        cpc: ['A61K9/209', 'A61K31/167'],
        cpcMore: 4,
        why: ['Title keyword match', 'Granted patent', 'Highly cited', 'Widely filed'],
        score: 'w-[87%]',
        snippet: [{ text: 'The first layer holds the ' }, { text: 'aspirin', hit: true }, { text: '; the second holds acetaminophen and ' }, { text: 'caffeine', hit: true }, { text: ', so the actives do not touch during storage.' }],
    },
    {
        number: 'WO2024052318A1',
        office: 'WO',
        type: 'Application',
        kind: 'A1',
        title: [{ text: 'Caffeine', hit: true }, { text: '-containing analgesic ' }, { text: 'tablet', hit: true }, { text: ' for tension-type headache' }],
        applicant: 'MERIDIAN HEALTH SCIENCES',
        inventors: 'MORENO LUCIA, PATEL RAVI +2 more',
        published: '2024-03-14',
        filed: '2023-09-12',
        priority: '2022-09-13',
        citedBy: 4,
        family: '3 publications in 3 offices',
        compounds: 2,
        ipc: ['A61K31/522', 'A61P29/02'],
        ipcMore: 0,
        cpc: ['A61K31/522', 'A61K31/167'],
        cpcMore: 2,
        why: ['Title keyword match', 'Publication date in range'],
        score: 'w-[71%]',
        snippet: [{ text: 'Analgesic compositions comprising ' }, { text: 'caffeine', hit: true }, { text: ' as an adjuvant are described for the acute treatment of tension-type headache.' }],
    },
    {
        number: 'US11834519B2',
        office: 'US',
        type: 'Granted',
        kind: 'B2',
        title: [{ text: 'Low-moisture granulation process for ' }, { text: 'aspirin', hit: true }, { text: ' combination ' }, { text: 'tablets', hit: true }],
        applicant: 'CRESTLINE MANUFACTURING LLC',
        inventors: 'HALL GRACE, NGUYEN TRAN +4 more',
        published: '2023-12-05',
        filed: '2022-03-30',
        priority: '2021-03-31',
        citedBy: 9,
        family: '4 publications in 4 offices',
        compounds: 3,
        ipc: ['A61K9/16', 'A61K31/616'],
        ipcMore: 1,
        cpc: ['A61K9/1652', 'A61J3/10'],
        cpcMore: 3,
        why: ['Title keyword match', 'Granted patent'],
        score: 'w-[64%]',
        snippet: [{ text: 'A dry granulation process holds residual moisture below 1.5% so that ' }, { text: 'aspirin', hit: true }, { text: ' degrades less in combination products.' }],
    },
    {
        number: 'JP2025041276A',
        office: 'JP',
        type: 'Application',
        kind: 'A',
        title: [{ text: 'Rapid-dissolving acetaminophen and ' }, { text: 'caffeine', hit: true }, { text: ' ' }, { text: 'tablet', hit: true }],
        applicant: 'AOBA PHARMACEUTICAL CO LTD',
        inventors: 'TANAKA KENJI, MORI AYA +3 more',
        published: '2025-03-21',
        filed: '2023-08-29',
        priority: '2023-08-29',
        citedBy: 2,
        family: '2 publications in 2 offices',
        compounds: 2,
        ipc: ['A61K9/20', 'A61K31/522'],
        ipcMore: 0,
        cpc: ['A61K9/0056'],
        cpcMore: 1,
        why: ['Title keyword match', 'Recent publication'],
        score: 'w-[58%]',
        snippet: [{ text: 'A disintegrant blend shortens dissolution of the ' }, { text: 'tablet', hit: true }, { text: ' in simulated gastric fluid.' }],
    },
];

/* "In the top 500" counts add up to 500 in every group. */
const FACETS: [string, [string, string][]][] = [
    ['Offices', [['US', '214'], ['EP', '132'], ['WO', '97'], ['CN', '33'], ['JP', '24']]],
    ['Years', [['2024-2026', '71'], ['2021-2023', '158'], ['2018-2020', '119'], ['2015-2017', '88'], ['2010-2014', '64']]],
    ['CPC subclasses', [['A61K', '412'], ['A61P', '61'], ['A61J', '18'], ['C07C', '6'], ['B30B', '3']]],
    ['Applicants', [['Northstar Pharma', '14'], ['Halverson Labs', '11'], ['Meridian Health', '8'], ['Crestline Mfg', '6'], ['Aoba Pharmaceutical', '5']]],
];

const SEARCH_FILTERS: [string, [string, string][]][] = [
    ['Scope', [['Offices', 'US, EP and WO'], ['Publication type', 'All']]],
    ['Classification & parties', [['IPC class', 'Any'], ['CPC class', 'Any'], ['Applicant', 'Any'], ['Inventor', 'Any']]],
    ['Dates', [['Publication date', 'Last 20 years'], ['Priority date', 'Any']]],
];

const CONCEPTS: { label: string; terms: string[] }[] = [
    { label: 'Concept 1', terms: ['"acetylsalicylic acid"', 'aspirin', 'ASA'] },
    { label: 'Concept 2', terms: ['caffeine'] },
    { label: 'Concept 3', terms: ['acetaminophen', 'paracetamol'] },
];

/* What the builder sends after each beat, with its operators marked. */
const QUERY_SENT: Passage[] = [
    [{ text: 'aspirin caffeine tablet' }],
    [{ text: '("acetylsalicylic acid" ' }, { text: 'OR', hit: true }, { text: ' aspirin ' }, { text: 'OR', hit: true }, { text: ' ASA)' }],
    [{ text: '("acetylsalicylic acid" ' }, { text: 'OR', hit: true }, { text: ' aspirin ' }, { text: 'OR', hit: true }, { text: ' ASA) (caffeine)' }],
    [{ text: '("acetylsalicylic acid" ' }, { text: 'OR', hit: true }, { text: ' aspirin ' }, { text: 'OR', hit: true }, { text: ' ASA) (caffeine) (acetaminophen ' }, { text: 'OR', hit: true }, { text: ' paracetamol) ' }, { text: 'NOT', hit: true }, { text: ' veterinary' }],
];

interface Match {
    number: string;
    type: 'Application' | 'Granted';
    title: string;
    applicant: string;
    published: string;
    passage: Passage;
    hits: [string, string][];
}

const MATCHES: Match[] = [
    {
        number: 'US20220024387A1',
        type: 'Application',
        title: 'Stabilized aspirin, acetaminophen and caffeine combination tablet',
        applicant: 'NORTHSTAR PHARMA INC',
        published: '2022-01-27',
        passage: [{ text: '...each tablet contains 250 mg of ' }, { text: 'acetylsalicylic acid', hit: true }, { text: ', 250 mg of ' }, { text: 'acetaminophen', hit: true }, { text: ' and 65 mg of ' }, { text: 'caffeine', hit: true }, { text: ', compressed with a low-moisture excipient blend...' }],
        hits: [['aspirin OR acetylsalicylic-acid OR asa', '64'], ['caffeine', '41'], ['acetaminophen OR paracetamol', '57']],
    },
    {
        number: 'US11834519B2',
        type: 'Granted',
        title: 'Low-moisture granulation process for aspirin combination tablets',
        applicant: 'CRESTLINE MANUFACTURING LLC',
        published: '2023-12-05',
        passage: [{ text: '...the granulate is dried until residual water is below 1.5%, after which ' }, { text: 'aspirin', hit: true }, { text: ' and ' }, { text: 'caffeine', hit: true }, { text: ' are blended with ' }, { text: 'paracetamol', hit: true }, { text: ' granules...' }],
        hits: [['aspirin OR acetylsalicylic-acid OR asa', '22'], ['caffeine', '9'], ['acetaminophen OR paracetamol', '14']],
    },
    {
        number: 'US20250213847A1',
        type: 'Application',
        title: 'Method of treating migraine with a fixed-dose analgesic combination',
        applicant: 'NORTHSTAR PHARMA INC',
        published: '2025-07-03',
        passage: [{ text: '...patients took two tablets, each containing ' }, { text: 'acetylsalicylic acid', hit: true }, { text: ', ' }, { text: 'acetaminophen', hit: true }, { text: ' and ' }, { text: 'caffeine', hit: true }, { text: ', at the onset of a migraine attack...' }],
        hits: [['aspirin OR acetylsalicylic-acid OR asa', '18'], ['caffeine', '16'], ['acetaminophen OR paracetamol', '12']],
    },
    {
        number: 'US20190388274A1',
        type: 'Application',
        title: 'Effervescent aspirin and caffeine composition with reduced sodium',
        applicant: 'BRIGHTWATER CONSUMER HEALTH',
        published: '2019-12-26',
        passage: [{ text: '...the granules dissolve in 150 ml of water within 90 seconds, releasing the ' }, { text: 'ASA', hit: true }, { text: ' and ' }, { text: 'caffeine', hit: true }, { text: ' before ' }, { text: 'paracetamol', hit: true }, { text: ' is added...' }],
        hits: [['aspirin OR acetylsalicylic-acid OR asa', '31'], ['caffeine', '12'], ['acetaminophen OR paracetamol', '4']],
    },
];

const JOB_BEATS = [
    { elapsed: '0:06', width: '18%' },
    { elapsed: '1:04', width: '52%' },
    { elapsed: '1:57', width: '88%' },
];

const PATENT = {
    number: 'US20220024387A1',
    title: 'Stabilized aspirin, acetaminophen and caffeine combination tablet',
};

const BIBLIO: [string, ReactNode][] = [
    ['Publication number', 'US20220024387A1'],
    ['Application number', 'US17374512'],
    ['Publication type', 'Application'],
    ['Jurisdiction', 'US'],
    ['Kind code', 'A1'],
    ['Legal status', 'Pending'],
    ['Family size', '7'],
    ['Cited-by count', '12'],
    ['Priority number', 'US63052118P'],
];

const BIBLIO_ROWS: [string, string[]][] = [
    ['Applicants', ['NORTHSTAR PHARMA INC']],
    ['Inventors', ['REYES ANA, OKAFOR DANIEL, LINDQVIST MAJA']],
    ['IPC classes', ['A61K31/616', 'A61K31/167', 'A61K31/522', 'A61K9/20', 'A61P29/02']],
    ['CPC classes', ['A61K31/616', 'A61K31/167', 'A61K31/522', 'A61K9/2054', 'A61K9/2013', 'A61K9/2866', 'A61K47/38', 'A61P25/06', 'A61P29/02']],
];

const FAMILY_MEMBERS: [string, string, string, string][] = [
    ['US20220024387A1', 'US', 'A1', '2022-01-27'],
    ['US11952208B2', 'US', 'B2', '2024-04-09'],
    ['EP4182376A1', 'EP', 'A1', '2023-05-24'],
    ['WO2022015497A1', 'WO', 'A1', '2022-01-20'],
    ['CA3184620A1', 'CA', 'A1', '2022-01-20'],
    ['JP2023534107A', 'JP', 'A', '2023-08-08'],
    ['AU2021309482A1', 'AU', 'A1', '2023-02-16'],
];

interface ClaimItem {
    number: number;
    dependsOn?: number;
    depth: 0 | 1 | 2;
    text: string;
}

const CLAIMS: ClaimItem[] = [
    { number: 1, depth: 0, text: 'A pharmaceutical tablet comprising: (a) from 200 mg to 300 mg of acetylsalicylic acid; (b) from 200 mg to 300 mg of acetaminophen; (c) from 50 mg to 80 mg of caffeine; and (d) a pharmaceutically acceptable excipient blend comprising microcrystalline cellulose and pregelatinised starch; wherein the weight ratio of acetylsalicylic acid to caffeine is from 3:1 to 5:1, the acetylsalicylic acid, the acetaminophen and the caffeine are present in a single compressed layer, and the tablet has a residual water content below 1.5% by weight.' },
    { number: 2, dependsOn: 1, depth: 1, text: 'The tablet of claim 1, comprising 250 mg of acetylsalicylic acid, 250 mg of acetaminophen and 65 mg of caffeine, wherein the tablet core has a total weight of from 750 mg to 850 mg and a hardness of from 80 N to 140 N.' },
    { number: 3, dependsOn: 1, depth: 1, text: 'The tablet of claim 1, wherein the tablet core is coated with a film coating present in an amount of from 2% to 4% by weight of the tablet core, the film coating limiting water uptake by the tablet core during storage.' },
    { number: 4, dependsOn: 3, depth: 2, text: 'The tablet of claim 3, wherein the film coating comprises hydroxypropyl methylcellulose and a plasticiser, and the coated tablet disintegrates within 15 minutes in water at 37 degrees C.' },
    { number: 5, dependsOn: 1, depth: 1, text: 'The tablet of claim 1, wherein the excipient blend further comprises from 0.5% to 2% by weight of stearic acid as a lubricant, and the tablet is free of magnesium stearate and of other alkaline earth metal salts of fatty acids.' },
    { number: 6, dependsOn: 1, depth: 1, text: 'The tablet of claim 1, wherein free salicylic acid does not exceed 3% of the acetylsalicylic acid content after 12 months of storage at 25 degrees C and 60% relative humidity in a closed container, as measured by HPLC.' },
    { number: 7, dependsOn: 6, depth: 2, text: 'The tablet of claim 6, wherein free salicylic acid does not exceed 1.5% of the acetylsalicylic acid content after 6 months of storage at 40 degrees C and 75% relative humidity, and 4-aminophenol does not exceed 0.1% of the acetaminophen content.' },
    { number: 8, dependsOn: 1, depth: 1, text: 'The tablet of claim 1, wherein the microcrystalline cellulose and the pregelatinised starch are present in a weight ratio of from 2:1 to 4:1, and each has a loss on drying of less than 3% before blending.' },
    { number: 9, dependsOn: 1, depth: 1, text: 'The tablet of claim 1, wherein at least 85% of each of the acetylsalicylic acid, the acetaminophen and the caffeine dissolves within 30 minutes in 900 ml of 0.05 M acetate buffer at pH 4.5, using USP apparatus 2 at 50 rpm.' },
    { number: 12, depth: 0, text: 'A method of treating acute pain or a migraine attack in a human patient, comprising orally administering to the patient, at the onset of the pain or the attack, one or two tablets according to any one of claims 1 to 9, wherein not more than four tablets are administered in any 24-hour period.' },
    { number: 13, dependsOn: 12, depth: 1, text: 'The method of claim 12, wherein the migraine attack is a migraine without aura, and the patient is free of pain within 2 hours of administration of two tablets.' },
    { number: 18, depth: 0, text: 'A process of making the tablet of claim 1, comprising: dry-blending the acetylsalicylic acid, the acetaminophen and the caffeine with the excipient blend at a relative humidity below 40%; and compressing the blend at a force of from 10 kN to 14 kN, without a wet granulation step.' },
];

const CLAIM_INDENT = ['ml-0', 'ml-5', 'ml-10'] as const;

const CLAIM_STRUCTURE: [string, string, string][] = [
    ['Claim 1', 'Tablet', '11 dependents'],
    ['Claim 12', 'Method of treatment', '5 dependents'],
    ['Claim 18', 'Process of making', '2 dependents'],
];

const CLAIM_COMPOUNDS: [string, string][] = [
    ['Aspirin', 'Claims 1, 2, 6, 7, 9'],
    ['Acetaminophen', 'Claims 1, 2, 7, 9'],
    ['Caffeine', 'Claims 1, 2, 9'],
    ['Salicylic acid', 'Claims 6, 7'],
    ['4-Aminophenol', 'Claim 7'],
];

const DESCRIPTION_SECTIONS: [string, string, boolean?][] = [
    ['Field', '[0001]'],
    ['Background', '[0002]'],
    ['Summary', '[0009]'],
    ['Detailed description', '[0014]', true],
    ['Examples', '[0034]'],
    ['Claims', '1-21'],
];

const TERM_COUNTS: [string, number, string][] = [
    ['aspirin or acetylsalicylic acid', 64, 'w-full'],
    ['acetaminophen', 57, 'w-[89%]'],
    ['caffeine', 41, 'w-[64%]'],
];

const CITATIONS: { group: string; rows: { number: string; title: string; date: string; by: 'Examiner' | 'Applicant' }[] }[] = [
    {
        group: 'Cited by · 12',
        rows: [
            { number: 'US20250213847A1', title: 'Method of treating migraine with a fixed-dose analgesic combination', date: '2025-07-03', by: 'Examiner' },
            { number: 'JP2025041276A', title: 'Rapid-dissolving acetaminophen and caffeine tablet', date: '2025-03-21', by: 'Applicant' },
            { number: 'WO2025017462A1', title: 'Orally disintegrating analgesic film containing caffeine', date: '2025-01-23', by: 'Examiner' },
            { number: 'US20240156831A1', title: 'Moisture-barrier blister pack for acid-labile tablets', date: '2024-05-16', by: 'Examiner' },
            { number: 'US11834519B2', title: 'Low-moisture granulation process for aspirin combination tablets', date: '2023-12-05', by: 'Applicant' },
        ],
    },
    {
        group: 'References · 9',
        rows: [
            { number: 'EP4012734B1', title: 'Bilayer tablet separating aspirin from acetaminophen', date: '2023-06-14', by: 'Examiner' },
            { number: 'US20190388274A1', title: 'Effervescent aspirin and caffeine composition with reduced sodium', date: '2019-12-26', by: 'Examiner' },
            { number: 'WO2014186329A1', title: 'Moisture-protective film coating for acid-labile actives', date: '2014-11-20', by: 'Examiner' },
            { number: 'US20090087411A1', title: 'Direct compression of acetylsalicylic acid with dry binders', date: '2009-04-02', by: 'Applicant' },
            { number: 'US7462649B2', title: 'Analgesic composition with caffeine and a stabilising acid', date: '2008-12-09', by: 'Applicant' },
        ],
    },
];

/* Where each disclosed compound appears in this record. */
const COMPOUND_USE: Record<string, { claims: string; paragraphs: string; mentions: number }> = {
    Aspirin: { claims: '1, 2, 6, 7, 9', paragraphs: '[0002], [0018], [0019], Examples 1-3', mentions: 64 },
    Acetaminophen: { claims: '1, 2, 7, 9', paragraphs: '[0002], [0018], Examples 1-3', mentions: 57 },
    Caffeine: { claims: '1, 2, 9', paragraphs: '[0002], [0018], [0022]', mentions: 41 },
    'Salicylic acid': { claims: '6, 7', paragraphs: '[0002], [0018], Example 1', mentions: 23 },
    Ibuprofen: { claims: 'None', paragraphs: '[0031]', mentions: 3 },
    '4-Aminophenol': { claims: '7', paragraphs: '[0024], [0025]', mentions: 6 },
    'Acetic acid': { claims: 'None', paragraphs: '[0002], [0024]', mentions: 4 },
    Theophylline: { claims: 'None', paragraphs: '[0028]', mentions: 2 },
    Theobromine: { claims: 'None', paragraphs: '[0028]', mentions: 2 },
    Paraxanthine: { claims: 'None', paragraphs: '[0028], [0029]', mentions: 3 },
};

type TagTone = 'default' | 'green' | 'gold' | 'blue' | 'red';

interface Trial {
    nct: string;
    phase: string;
    status: string;
    statusTone: TagTone;
    results?: boolean;
    title: string;
    sponsor: string;
    conditions: string;
    interventions: string;
    compounds: string;
    dates: [string, string][];
}

const TRIALS: Trial[] = [
    {
        nct: 'NCT06418253',
        phase: 'Phase 2',
        status: 'Recruiting',
        statusTone: 'green',
        title: 'Fixed-Dose Aspirin, Acetaminophen and Caffeine for Acute Migraine in Adults',
        sponsor: 'Northstar Pharma',
        conditions: 'Migraine',
        interventions: 'Aspirin/acetaminophen/caffeine tablet, Placebo',
        compounds: 'Aspirin, Acetaminophen, Caffeine',
        dates: [['First posted', '2025-02-11'], ['Start', '2025-04-01'], ['Primary completion', '2026-12-31 (estimated)'], ['Enrolment', '240']],
    },
    {
        nct: 'NCT03952141',
        phase: 'Phase 3',
        status: 'Completed',
        statusTone: 'default',
        results: true,
        title: 'Caffeine as an Adjuvant to Acetaminophen in Tension-Type Headache',
        sponsor: 'Meridian Health Sciences',
        conditions: 'Tension-Type Headache',
        interventions: 'Acetaminophen, Caffeine',
        compounds: 'Acetaminophen, Caffeine',
        dates: [['First posted', '2019-06-03'], ['Start', '2019-09-16'], ['Primary completion', '2021-08-30'], ['Enrolment', '612']],
    },
    {
        nct: 'NCT05187734',
        phase: 'Phase 3',
        status: 'Completed',
        statusTone: 'default',
        results: true,
        title: 'Aspirin, Acetaminophen and Caffeine Versus Ibuprofen in Acute Migraine',
        sponsor: 'Lakeshore University Hospital',
        conditions: 'Migraine Without Aura',
        interventions: 'Fixed-dose combination tablet, Ibuprofen 400 mg',
        compounds: 'Aspirin, Acetaminophen, Caffeine, Ibuprofen',
        dates: [['First posted', '2022-01-12'], ['Start', '2022-03-07'], ['Primary completion', '2024-02-28'], ['Enrolment', '420']],
    },
    {
        nct: 'NCT06622870',
        phase: 'Phase 1',
        status: 'Active, not recruiting',
        statusTone: 'gold',
        title: 'Bioavailability of a Bilayer Aspirin and Acetaminophen Tablet',
        sponsor: 'Halverson Labs',
        conditions: 'Healthy Volunteers',
        interventions: 'Bilayer tablet, Reference tablets',
        compounds: 'Aspirin, Acetaminophen',
        dates: [['First posted', '2024-10-08'], ['Start', '2024-11-04'], ['Primary completion', '2025-06-27'], ['Enrolment', '36']],
    },
    {
        nct: 'NCT04761129',
        phase: 'Phase 4',
        status: 'Terminated',
        statusTone: 'red',
        title: 'Caffeine-Containing Analgesics and Medication-Overuse Headache',
        sponsor: 'Nordvik Headache Centre',
        conditions: 'Medication Overuse Headache',
        interventions: 'Withdrawal of combination analgesics',
        compounds: 'Caffeine, Acetaminophen',
        dates: [['First posted', '2021-02-19'], ['Start', '2021-05-03'], ['Primary completion', '2023-01-31'], ['Enrolment', '88']],
    },
];

const PAPERS = [
    {
        type: 'review',
        open: true,
        title: [{ text: 'Caffeine', hit: true }, { text: ' as an analgesic adjuvant: a systematic review of combination trials' }] as Passage,
        authors: 'L. Moreno, R. Patel, H. Sato, K. Ito et al.',
        source: 'Journal of Headache Pharmacology · Mar 2021',
        doi: '10.5555/jhp.2021.0311',
        cited: '486',
    },
    {
        type: 'article',
        open: false,
        title: [{ text: 'Hydrolysis of acetylsalicylic acid in fixed-dose ' }, { text: 'aspirin', hit: true }, { text: ' and ' }, { text: 'caffeine', hit: true }, { text: ' tablets' }] as Passage,
        authors: 'G. Hall, T. Nguyen',
        source: 'Pharmaceutical Stability Letters · Aug 2018',
        doi: '10.5555/psl.2018.0517',
        cited: '142',
    },
    {
        type: 'article',
        open: true,
        title: [{ text: 'Aspirin', hit: true }, { text: ', acetaminophen and ' }, { text: 'caffeine', hit: true }, { text: ' versus ibuprofen for acute migraine: a randomised trial' }] as Passage,
        authors: 'P. Kowalski, T. Adeyemi, S. Lindgren et al.',
        source: 'Clinical Neurology Reports · Jun 2024',
        doi: '10.5555/cnr.2024.0623',
        cited: '37',
    },
    {
        type: 'article',
        open: true,
        title: [{ text: 'Caffeine', hit: true }, { text: ' dose and analgesic response in acetaminophen combinations' }] as Passage,
        authors: 'M. Okonkwo, J. Fischer',
        source: 'European Journal of Clinical Analgesia · Nov 2022',
        doi: '10.5555/ejca.2022.1184',
        cited: '64',
    },
    {
        type: 'preprint',
        open: true,
        title: [{ text: 'Effervescent versus standard ' }, { text: 'aspirin', hit: true }, { text: ' tablets: dissolution and early absorption' }] as Passage,
        authors: 'A. Petrov, C. Duarte et al.',
        source: 'Pharmaceutics Preprints · Feb 2025',
        doi: '10.5555/pp.2025.0207',
        cited: '3',
    },
];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Walkthrough
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export function AnimatedPatentSearch() {
    const [frame, setFrame] = useState<Frame>({ scene: 'basic', step: 0 });
    const [typed, setTyped] = useState(0);
    const [reducedMotion, setReducedMotion] = useState(false);

    const runCycle = useCallback(() => {
        setFrame({ scene: 'basic', step: 0 });
        setTyped(0);
        const timers: ReturnType<typeof setTimeout>[] = [];
        for (let i = 1; i <= QUERY.length; i++) {
            timers.push(setTimeout(() => setTyped(i), TYPE_START + i * TYPE_SPEED));
        }
        TIMELINE.forEach(([at, scene, step]) => {
            timers.push(setTimeout(() => setFrame({ scene, step }), at));
        });
        return timers;
    }, []);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        if (reducedMotion) {
            setFrame(STATIC_FRAME);
            setTyped(QUERY.length);
            return;
        }
        let timers = runCycle();
        const interval = setInterval(() => {
            timers.forEach(clearTimeout);
            timers = runCycle();
        }, T_LOOP);
        return () => {
            timers.forEach(clearTimeout);
            clearInterval(interval);
        };
    }, [runCycle, reducedMotion]);

    const { scene, step } = frame;
    const hidden = scene === 'fadeout' || scene === 'idle';
    const shown: VisibleScene = hidden ? 'trials' : scene;
    const shownStep = hidden ? 1 : step;
    const corpus: Corpus = shown === 'papers' ? 'Papers' : shown === 'trials' ? 'Trials' : 'Patents';

    return (
        <div
            aria-hidden="true"
            role="img"
            className={`relative flex select-none flex-col overflow-hidden rounded-xl border border-card-border bg-[#f8f8fa] shadow-2xl shadow-black/10 [font-family:var(--font-dashboard)] ${MOCKUP_HEIGHT}`}
        >
            <BrowserMockupChrome url={browserUrl(shown, shownStep)} record={RECORD} screen="Prior art search" />
            <motion.div
                className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden md:grid-cols-[170px_minmax(0,1fr)] lg:grid-cols-[190px_minmax(0,1fr)]"
                initial={false}
                animate={{ opacity: hidden ? 0.18 : 1 }}
                transition={{ duration: 0.45, ease: EASE }}
            >
                <AppSidebar />
                <div className="flex min-w-0 flex-col overflow-hidden">
                    <AppTopBar />
                    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden bg-[#f4f5f7] p-2.5 sm:p-3 lg:p-4">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={shown === 'detail' ? 'detail-head' : 'search-head'}
                                className="shrink-0"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6, transition: { duration: 0.18, ease: EASE } }}
                                transition={{ duration: 0.32, ease: EASE }}
                            >
                                {shown === 'detail' ? <DetailHeader loading={shownStep === 0} /> : <SearchHeader corpus={corpus} searches={searchCount(shown, shownStep)} />}
                            </motion.div>
                        </AnimatePresence>
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={shown}
                                className="flex min-h-0 flex-1 flex-col"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6, transition: { duration: 0.18, ease: EASE } }}
                                transition={{ duration: 0.32, ease: EASE }}
                            >
                                {shown === 'basic' && <BasicView step={shownStep} typed={QUERY.slice(0, typed)} />}
                                {shown === 'builder' && <BuilderView step={shownStep} />}
                                {shown === 'job' && <JobView step={shownStep} />}
                                {shown === 'matches' && <MatchesView step={shownStep} />}
                                {shown === 'detail' && <DetailView step={shownStep} />}
                                {shown === 'papers' && <PapersView step={shownStep} />}
                                {shown === 'trials' && <TrialsView step={shownStep} />}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function browserUrl(scene: VisibleScene, step: number) {
    const base = 'app.designyourinvention.com/prior-art/search';
    if (scene === 'basic') return step >= 2 ? `${base}?q=aspirin+caffeine+tablet` : base;
    if (scene === 'builder') return `${base}?view=builder`;
    if (scene === 'job' || scene === 'matches') return `${base}?view=builder&fullText=on`;
    if (scene === 'detail') return `app.designyourinvention.com/patents/${PATENT.number}#${tabForStep(step).toLowerCase().replace(' ', '-')}`;
    if (scene === 'papers') return `${base}?corpus=papers`;
    return `${base}?corpus=trials`;
}

/* The workspace's search counter moves on with every search the walkthrough runs. */
function searchCount(scene: VisibleScene, step: number) {
    if (scene === 'basic') return step >= 1 ? 65 : 64;
    if (scene === 'papers') return 67;
    if (scene === 'trials') return 68;
    if (scene === 'builder') return step >= 6 ? 66 : 65;
    return 66;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   App shell
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/* Sidebar and top bar mirror AnimatedDocketingWorkflow and
   AnimatedOfficeActionWorkflow (same workspace, sections and icons),
   with Prior Art Search active. */
const NAV_SECTIONS: [string, { label: string; icon: ReactNode; active?: boolean }[]][] = [
    ['MAIN', [
        { label: 'Dashboard', icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
        { label: 'Calendar', icon: <CalendarDays className="h-3.5 w-3.5" /> },
    ]],
    ['IP MANAGEMENT', [
        { label: 'Families', icon: <Folder className="h-3.5 w-3.5" /> },
        { label: 'Prior Art Search', icon: <BookOpen className="h-3.5 w-3.5" />, active: true },
        { label: 'Products', icon: <PillIcon className="h-3.5 w-3.5" /> },
        { label: 'PRV', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
        { label: 'PCT', icon: <Globe2 className="h-3.5 w-3.5" /> },
        { label: 'NPE Cases', icon: <FileText className="h-3.5 w-3.5" /> },
        { label: 'Office Actions', icon: <FileClock className="h-3.5 w-3.5" /> },
        { label: 'Annuity Fees', icon: <CircleDollarSign className="h-3.5 w-3.5" /> },
    ]],
    ['OPERATIONS', [
        { label: 'Costs', icon: <CircleDollarSign className="h-3.5 w-3.5" /> },
        { label: 'Firms', icon: <BriefcaseBusiness className="h-3.5 w-3.5" /> },
        { label: 'Documents', icon: <FileText className="h-3.5 w-3.5" /> },
        { label: 'Import Portfolio', icon: <Import className="h-3.5 w-3.5" /> },
        { label: 'Reminders', icon: <Bell className="h-3.5 w-3.5" /> },
        { label: 'Audit Log', icon: <History className="h-3.5 w-3.5" /> },
        { label: 'Patent World Map', icon: <Globe2 className="h-3.5 w-3.5" /> },
    ]],
    ['ADMIN', [
        { label: 'Settings', icon: <Settings className="h-3.5 w-3.5" /> },
    ]],
];

function AppSidebar() {
    return (
        <aside className="hidden min-w-0 flex-col border-r border-card-border bg-white md:flex">
            <div className="flex h-14 shrink-0 items-center gap-2 border-b border-card-border px-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/20">
                    <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <p className="truncate text-[12px] font-bold text-text-primary">Northstar IP</p>
                    <p className="text-[9px] text-primary">Portfolio Management</p>
                </div>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden px-2 py-1.5">
                {NAV_SECTIONS.map(([section, items]) => (
                    <div key={section} className="mb-1">
                        <p className="mb-0.5 px-2 text-[9px] font-bold uppercase tracking-wide text-slate-400">{section}</p>
                        <div className="space-y-0.5">
                            {items.map(item => (
                                <div
                                    key={item.label}
                                    className={`flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-semibold ${item.active ? 'bg-primary/10 text-primary' : 'text-slate-600'}`}
                                >
                                    <span className={item.active ? 'text-primary' : 'text-slate-500'}>{item.icon}</span>
                                    <span className="truncate">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="shrink-0 border-t border-card-border p-3">
                <p className="truncate text-[11px] font-bold text-text-primary">M. Chen</p>
                <p className="truncate text-[9px] text-slate-500">Patent Attorney</p>
            </div>
        </aside>
    );
}

function AppTopBar() {
    return (
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-card-border bg-white px-2.5 sm:h-14 sm:px-4">
            <div className="flex min-w-0 flex-1 items-center">
                <div className="flex min-w-0 items-center gap-2 md:hidden">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white shadow-md shadow-primary/20">
                        <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-[12px] font-bold text-text-primary">Prior Art Search</p>
                        <p className="truncate text-[9px] text-primary">Northstar IP</p>
                    </div>
                </div>
                <div className="hidden h-9 w-full max-w-[420px] items-center gap-2 rounded-lg border border-card-border bg-white px-3 text-[11px] text-slate-400 md:flex">
                    <Search className="h-4 w-4 shrink-0 text-slate-500" />
                    <span className="truncate">Search families, PRV, PCT, NPE, UUID</span>
                </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
                <Globe2 className="hidden h-4 w-4 text-slate-500 lg:block" />
                <CalendarDays className="hidden h-4 w-4 text-slate-500 lg:block" />
                <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-primary">
                    <Bell className="h-4 w-4" />
                    <span className="absolute -top-1 -right-1 rounded-full bg-red-600 px-1 text-[8px] font-bold text-white">17</span>
                </span>
                <div className="hidden items-center gap-2 sm:flex">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                        <User className="h-4 w-4" />
                    </div>
                    <div>
                        <p className="text-[11px] font-bold text-text-primary">M. Chen</p>
                        <p className="text-[9px] text-primary">Patent Attorney</p>
                    </div>
                </div>
            </div>
        </header>
    );
}

const CORPUS_SUBTITLE: Record<Corpus, string> = {
    Patents: 'Search patents and publications worldwide',
    Papers: 'Journal articles, preprints and other papers',
    Trials: 'Clinical trial records from ClinicalTrials.gov',
};

function SearchHeader({ corpus, searches }: { corpus: Corpus; searches: number }) {
    return (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
            <div className="min-w-0">
                <p className="text-[10px] text-slate-500">
                    Dashboard <span className="text-slate-300">/</span> <span className="text-slate-700">Prior Art Search</span>
                </p>
                <p className="mt-0.5 text-[15px] font-bold text-text-primary sm:text-[18px]">Prior Art Search</p>
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.p
                        key={corpus}
                        className="text-[10px] text-slate-500 sm:truncate sm:text-[11px]"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                        transition={{ duration: 0.25, ease: EASE }}
                    >
                        {CORPUS_SUBTITLE[corpus]}
                    </motion.p>
                </AnimatePresence>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <span className={`hidden items-center gap-1 text-[10px] text-slate-600 sm:inline-flex ${MONO}`}>
                    <Clock3 className="h-3 w-3" />
                    {searches} of 20,000 searches
                </span>
                <span className="hidden items-center gap-1 rounded-md border border-card-border bg-white px-2 py-1 text-[10px] font-semibold text-slate-600 lg:inline-flex">
                    <History className="h-3 w-3" /> History
                </span>
                <div className="grid flex-1 grid-cols-3 rounded-lg border border-card-border bg-white p-0.5 text-[11px] font-semibold sm:flex sm:flex-none">
                    {(['Patents', 'Papers', 'Trials'] as const).map(item => (
                        <span key={item} className={`relative rounded-md px-2 py-1 text-center sm:px-2.5 ${item === corpus ? 'text-primary' : 'text-slate-500'}`}>
                            {item === corpus && (
                                <motion.span layoutId="corpus-tab" className="absolute inset-0 rounded-md bg-primary/10" transition={{ duration: 0.3, ease: EASE }} />
                            )}
                            <span className="relative">{item}</span>
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   1. Basic search
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function BasicView({ step, typed }: { step: number; typed: string }) {
    const state = step >= 3 ? 'results' : step === 2 ? 'loading' : 'guide';
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            <Panel className="shrink-0 p-2.5 sm:p-3">
                <div className="flex items-center gap-2">
                    <ModeSelect />
                    <TextBuilderToggle builder={false} />
                    <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-primary/60 bg-white px-2.5 ring-2 ring-primary/10">
                        <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        <span className="min-w-0 truncate text-[11px] font-semibold text-text-primary sm:text-[12px]">
                            {typed}
                            {step === 0 && <span className="mockup-caret ml-px inline-block h-3 w-px translate-y-0.5 bg-text-primary" />}
                        </span>
                        {typed && <XCircle className="ml-auto hidden h-3.5 w-3.5 shrink-0 text-slate-400 sm:block" />}
                    </div>
                    <SearchButton pressed={step === 1} />
                </div>
            </Panel>
            <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[176px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
                <Panel className="hidden min-h-0 overflow-hidden p-3 lg:block">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={state === 'guide' ? 'filters' : 'facets'}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, transition: { duration: 0.15 } }}
                            transition={{ duration: 0.25, ease: EASE }}
                        >
                            {state === 'guide' ? <SearchFilters /> : <Facets loading={state === 'loading'} />}
                        </motion.div>
                    </AnimatePresence>
                </Panel>
                <div className="flex min-h-0 flex-col overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={state}
                            className="flex min-h-0 flex-1 flex-col"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, transition: { duration: 0.15 } }}
                            transition={{ duration: 0.25, ease: EASE }}
                        >
                            {state === 'guide' && <QuickReference />}
                            {state === 'loading' && <ResultsSkeleton count={4} />}
                            {state === 'results' && (
                                <>
                                    <div className="flex shrink-0 items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold text-text-primary sm:text-[12px]">
                                                2,847 results <span className="font-normal text-slate-500">· Showing 1 to 25</span>
                                            </p>
                                            <p className="truncate text-[9px] text-slate-500 sm:text-[10px]">Also searched: aspirin: acetylsalicylic acid, ASA</p>
                                            <p className="hidden truncate text-[9px] text-slate-500 sm:block">Showing the 500 most relevant. Narrow the search or sort by date to see more.</p>
                                        </div>
                                        <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                                            <span className="inline-flex items-center gap-1 rounded-md border border-card-border bg-white px-2 py-1 text-[10px] text-text-primary">
                                                Sort by Relevance <ChevronDown className="h-3 w-3 text-slate-400" />
                                            </span>
                                            <span className={`hidden items-center gap-1 text-[10px] text-slate-500 xl:inline-flex ${MONO}`}>
                                                <ChevronLeft className="h-3 w-3" />
                                                <span className="rounded border border-primary px-1.5 text-primary">1</span> 2 3 4 5 ... 20
                                                <ChevronRight className="h-3 w-3" />
                                            </span>
                                        </div>
                                    </div>
                                    <div className="mt-2 min-h-0 flex-1 space-y-2 overflow-hidden">
                                        {RESULTS.map((result, index) => (
                                            <PatentCard key={result.number} result={result} index={index} />
                                        ))}
                                    </div>
                                </>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

function SearchFilters() {
    return (
        <>
            <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold text-text-primary">Filters</p>
                <span className="text-[9px] text-slate-500">Clear</span>
            </div>
            {SEARCH_FILTERS.map(([group, rows]) => (
                <div key={group} className="mt-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{group}</p>
                    <div className="mt-1 space-y-1">
                        {rows.map(([label, value]) => (
                            <div key={label} className="rounded-md border border-card-border px-2 py-1 text-[10px]">
                                <p className="text-slate-600">{label}</p>
                                <p className="truncate text-slate-400">{value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            <p className="mt-2.5 text-[9px] font-bold uppercase tracking-wide text-slate-400">Options</p>
            <div className="mt-1 space-y-1.5">
                <SwitchRow label="One result per family" on={false} />
                <SwitchRow label="Expand synonyms" on />
                <SwitchRow label="Search full text (US)" on={false} />
            </div>
        </>
    );
}

/* Shown only once a search runs: placeholders while it loads, then counts. */
function Facets({ loading }: { loading: boolean }) {
    return (
        <>
            <p className="text-[11px] font-bold text-text-primary">In the top 500</p>
            {FACETS.map(([group, rows]) => (
                <div key={group} className="mt-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{group}</p>
                    <div className="mt-1 space-y-1">
                        {rows.map(([label, count], index) => (
                            <div key={label} className="flex items-center justify-between gap-2 text-[10px]">
                                {loading ? (
                                    <>
                                        <Skeleton className={`h-2.5 ${['w-20', 'w-16', 'w-24', 'w-14', 'w-20'][index]}`} />
                                        <Skeleton className="h-2.5 w-5" />
                                    </>
                                ) : (
                                    <>
                                        <span className="flex min-w-0 items-center gap-1.5 truncate text-slate-700">
                                            <span className="h-2.5 w-2.5 shrink-0 rounded-sm border border-slate-300" />
                                            {label}
                                        </span>
                                        <span className={`text-slate-500 ${MONO}`}>{count}</span>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </>
    );
}

/* Tips from the app's own Quick Reference panel, shown before the first search. */
const QUICK_REFERENCE: [string, string][] = [
    ['Keyword Search', 'Use 2 to 5 specific technical terms. Quotes keep a phrase together, OR adds alternatives and NOT (or a leading minus) excludes a word.'],
    ['Patent Number Lookup', 'Choose Number and enter any publication number; spaces, slashes and kind codes are cleaned automatically.'],
    ['Inventor Search', 'Choose Inventor and type the name. Add offices or dates in Filters to narrow a common name.'],
    ['Applicant Search', 'Choose Applicant and type the company or institution. Try the name as filed and its variants.'],
    ['Synonym Expansion', 'Common abbreviations are expanded while Expand synonyms is on: "ASA" also finds "acetylsalicylic acid".'],
    ['Class Filters', 'Narrow by technology with an IPC or CPC class: A61K31 (medicinal), A61K9 (dosage forms), A61P25 (nervous system).'],
    ['Date Filters', 'Filter by publication or priority date. Without a start date the last 20 years are searched; without offices, US, EP and WO.'],
    ['Cross-Reference', 'For comprehensive prior art analysis, cross-reference results with other sources. No single search tool is exhaustive.'],
];

function QuickReference() {
    return (
        <Panel className="flex min-h-0 flex-1 flex-col overflow-hidden p-3">
            <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold text-text-primary">Quick Reference</p>
                <span className="text-[10px] font-semibold text-primary">
                    <span className="sm:hidden">Full guide</span>
                    <span className="hidden sm:inline">View detailed guide with examples</span>
                </span>
            </div>
            <div className="mt-2 grid min-h-0 flex-1 content-start gap-2 sm:auto-rows-fr sm:grid-cols-2 sm:content-stretch">
                {QUICK_REFERENCE.map(([title, text], index) => (
                    <div key={title} className={`rounded-lg border border-card-border bg-[#fafbfc] p-2.5 ${index > 3 ? 'hidden sm:block' : ''}`}>
                        <p className="text-[10px] font-bold text-text-primary">{title}</p>
                        <p className="mt-0.5 line-clamp-3 text-[10px] leading-relaxed text-slate-600 sm:line-clamp-none">{text}</p>
                    </div>
                ))}
            </div>
            <div className="mt-2 hidden shrink-0 grid-cols-2 gap-x-4 gap-y-1 border-t border-card-border pt-2 text-[10px] text-slate-600 sm:grid">
                {['Patents from 20 major offices, or all offices', 'Title and abstract by default; claims in Title + Abstract + Claims mode', 'Sort by relevance, date, citations or priority', 'Automatic synonym expansion for pharma and biotech'].map(line => (
                    <span key={line} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" /> {line}
                    </span>
                ))}
            </div>
        </Panel>
    );
}

function PatentCard({ result, index }: { result: PatentResult; index: number }) {
    return (
        <motion.article
            className="rounded-lg border border-card-border bg-white p-2.5 sm:p-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: index * 0.08, ease: EASE }}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="h-3 w-3 shrink-0 rounded-sm border border-slate-300" />
                    <span className={`text-[10px] font-semibold text-primary sm:text-[11px] ${MONO}`}>{result.number}</span>
                    <Tag tone="blue">{result.office}</Tag>
                    <Tag tone={result.type === 'Granted' ? 'green' : 'gold'}>{result.type}</Tag>
                    <span className="hidden sm:inline-flex"><Tag>{result.kind}</Tag></span>
                </div>
                <div className="hidden shrink-0 items-center gap-1 sm:flex">
                    <MiniButton>
                        <ChevronDown className="h-2.5 w-2.5" /> Details
                    </MiniButton>
                    <MiniButton>
                        <BookOpen className="h-2.5 w-2.5" /> Read
                    </MiniButton>
                    <span className="hidden lg:inline-flex">
                        <MiniButton>
                            <ExternalLink className="h-2.5 w-2.5" /> Open in
                        </MiniButton>
                    </span>
                    <MiniButton primary>
                        <Plus className="h-2.5 w-2.5" /> Save
                    </MiniButton>
                </div>
            </div>
            <p className="mt-1.5 text-[11px] font-semibold leading-snug text-text-primary sm:text-[12px]">
                <PassageText passage={result.title} />
            </p>
            <p className="mt-1 flex items-center gap-1 truncate text-[10px] text-slate-600">
                <Building2 className="h-3 w-3 shrink-0" /> {result.applicant}
                <span className="hidden truncate text-slate-400 md:inline">· Inventors: {result.inventors}</span>
            </p>
            <div className="mt-1.5 hidden flex-wrap gap-1 sm:flex">
                <Chip label="Published" value={result.published} />
                <Chip label="Filed" value={result.filed} />
                <span className="hidden xl:inline-flex"><Chip label="Priority" value={result.priority} /></span>
                <Chip label="Cited by" value={String(result.citedBy)} />
                <span className="hidden md:inline-flex"><Chip label="Family" value={result.family} /></span>
                <span className="inline-flex items-center rounded-md border border-primary/20 bg-primary/5 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
                    {result.compounds} compounds
                </span>
            </div>
            <div className={`mt-1.5 hidden flex-wrap items-center gap-1 text-[9px] text-slate-500 md:flex ${MONO}`}>
                <span>IPC</span>
                {result.ipc.map(code => <CodeChip key={code}>{code}</CodeChip>)}
                {result.ipcMore > 0 && <span className="text-primary">+{result.ipcMore}</span>}
                <span className="ml-1.5">CPC</span>
                {result.cpc.map(code => <CodeChip key={code}>{code}</CodeChip>)}
                {result.cpcMore > 0 && <span className="text-primary">+{result.cpcMore}</span>}
                <span className="ml-auto flex shrink-0 items-center gap-1.5 [font-family:var(--font-dashboard)]">
                    Score
                    <span className="block h-1 w-14 overflow-hidden rounded-full bg-slate-100">
                        <span className={`block h-full rounded-full bg-emerald-600 ${result.score}`} />
                    </span>
                </span>
            </div>
            <div className="mt-1.5 hidden flex-wrap items-center gap-1 md:flex">
                <span className="text-[9px] text-slate-500">Why this matched:</span>
                {result.why.map(reason => (
                    <span key={reason} className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] text-emerald-700">{reason}</span>
                ))}
            </div>
            <p className="mt-1.5 truncate text-[10px] text-slate-600">
                <PassageText passage={result.snippet} />
            </p>
        </motion.article>
    );
}

function ResultsSkeleton({ count = 3 }: { count?: number }) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
            <div className="shrink-0">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="mt-1.5 h-2.5 w-48" />
            </div>
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className="shrink-0 rounded-lg border border-card-border bg-white p-3">
                    <div className="flex gap-1.5">
                        <Skeleton className="h-3.5 w-32" />
                        <Skeleton className="h-3.5 w-8" />
                        <Skeleton className="h-3.5 w-16" />
                        <Skeleton className="ml-auto h-3.5 w-24" />
                    </div>
                    <Skeleton className="mt-2 h-3.5 w-3/4" />
                    <Skeleton className="mt-1.5 h-2.5 w-40" />
                    <div className="mt-2 flex gap-1.5">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-4 w-14" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="mt-2 h-2.5 w-full" />
                    <Skeleton className="mt-1.5 h-2.5 w-5/6" />
                </div>
            ))}
        </div>
    );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   2. Boolean builder and full text
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function BuilderView({ step }: { step: number }) {
    const fullText = step >= 5;
    const filled = Math.min(step, 3);
    return (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_200px] lg:grid-rows-[minmax(0,1fr)]">
            <Panel className="flex min-h-0 flex-col overflow-hidden p-2.5 sm:p-3">
                <div className="flex shrink-0 items-center gap-2">
                    <ModeSelect />
                    <TextBuilderToggle builder />
                    <span className="ml-auto text-[10px] text-slate-500">{filled} of 8 concepts used</span>
                </div>
                <div className="mt-2.5 shrink-0 space-y-1.5">
                    {CONCEPTS.map((concept, index) => (
                        <div key={concept.label}>
                            {index > 0 && (
                                <div className="flex items-center gap-2 py-0.5 pl-3">
                                    <span className="h-3 w-px bg-primary/30" />
                                    <span className={`rounded bg-primary/10 px-1.5 text-[9px] font-bold text-primary ${MONO}`}>AND</span>
                                </div>
                            )}
                            <div className={`flex items-center gap-2 rounded-lg border bg-white px-2.5 py-1.5 transition-colors duration-300 ${step === index + 1 ? 'border-primary/50 ring-2 ring-primary/10' : 'border-card-border'}`}>
                                <span className="w-16 shrink-0 text-[10px] font-semibold text-slate-500">{concept.label}</span>
                                <div className="flex min-h-5 min-w-0 flex-1 flex-wrap items-center gap-1">
                                    {step > index ? (
                                        concept.terms.map((term, i) => (
                                            <motion.span
                                                key={term}
                                                className="inline-flex items-center gap-1"
                                                initial={{ opacity: 0, scale: 0.92 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ duration: 0.25, delay: i * 0.12, ease: EASE }}
                                            >
                                                {i > 0 && <span className={`text-[9px] font-bold text-primary ${MONO}`}>OR</span>}
                                                <span className="rounded-md border border-primary/20 bg-primary/5 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{term}</span>
                                            </motion.span>
                                        ))
                                    ) : (
                                        <span className="truncate text-[10px] text-slate-400">A word, phrase or synonym, then Enter</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div className="flex items-center gap-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        <Plus className="h-3 w-3" /> Add a concept
                    </div>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                        <div className="flex items-center gap-2 rounded-lg border border-dashed border-card-border bg-white px-2.5 py-1.5">
                            <span className="w-14 shrink-0 text-[10px] font-semibold text-slate-500">Exclude</span>
                            {step >= 3 ? (
                                <motion.span
                                    className="inline-flex items-center gap-1"
                                    initial={{ opacity: 0, scale: 0.92 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.25, delay: 0.24, ease: EASE }}
                                >
                                    <span className={`text-[9px] font-bold text-red-600 ${MONO}`}>NOT</span>
                                    <span className="rounded-md border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-700">veterinary</span>
                                </motion.span>
                            ) : (
                                <span className="truncate text-[10px] text-slate-400">Words the result must not contain</span>
                            )}
                        </div>
                        <div className="hidden items-center gap-2 rounded-lg border border-dashed border-card-border bg-white px-2.5 py-1.5 sm:flex">
                            <span className="w-10 shrink-0 text-[10px] font-semibold text-slate-500">Near</span>
                            <span className="truncate text-[10px] text-slate-400">Word within 5 words of Word</span>
                        </div>
                    </div>
                </div>
                <div className="mt-2.5 shrink-0">
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Query sent</p>
                    <div className={`mt-1 overflow-hidden rounded-lg border border-card-border bg-[#fafbfc] px-2.5 py-1.5 text-[10px] text-slate-700 ${MONO}`}>
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.p
                                key={filled}
                                className="truncate sm:whitespace-normal"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                                transition={{ duration: 0.25, ease: EASE }}
                            >
                                <PassageText passage={QUERY_SENT[filled]} />
                            </motion.p>
                        </AnimatePresence>
                    </div>
                </div>
                <AnimatePresence initial={false}>
                    {fullText && (
                        <motion.div
                            className="shrink-0 overflow-hidden"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            transition={{ duration: 0.28, ease: EASE }}
                        >
                            <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[10px] leading-snug text-blue-800">
                                <Info className="mt-px h-3 w-3 shrink-0" />
                                Full-text search cannot require an exact phrase yet. These are searched as all their words, in any order.
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div className="mt-2.5 flex shrink-0 flex-wrap items-end justify-between gap-2 rounded-lg border border-card-border bg-[#fafbfc] px-2.5 py-2">
                    <div className="space-y-1.5">
                        <span className="hidden sm:flex"><SwitchRow label="One result per family" on={false} /></span>
                        <SwitchRow label="Expand synonyms" on />
                        <div className={`rounded-md transition-shadow duration-300 ${step === 4 ? 'ring-2 ring-primary/30 ring-offset-2' : ''}`}>
                            <SwitchRow label="Search full text (US)" on={fullText} />
                        </div>
                        <p className="hidden max-w-[440px] text-[9px] leading-snug text-slate-500 sm:block">
                            Reads the description text of US publications: the last 10 years, or from your publication start date. Takes one to three minutes.
                        </p>
                    </div>
                    <SearchButton pressed={step === 6} ring={step === 5} />
                </div>
                <div className="mt-2.5 hidden min-h-0 flex-1 grid-cols-3 gap-2 overflow-hidden sm:grid">
                    {[
                        ['One row, one idea', 'The words in a row are joined by OR, so put a term and its synonyms together.'],
                        ['Rows narrow the search', 'Rows are joined by AND, up to 8 concepts. Each row must match.'],
                        ['Exclude and Near', 'Exclude drops results with a word. Near finds two words within 5 words of each other.'],
                    ].map(([title, text]) => (
                        <div key={title} className="rounded-lg border border-card-border bg-[#fafbfc] p-2">
                            <p className="text-[10px] font-bold text-text-primary">{title}</p>
                            <p className="mt-0.5 text-[9px] leading-relaxed text-slate-600">{text}</p>
                        </div>
                    ))}
                </div>
            </Panel>
            <Panel className={`hidden min-h-0 overflow-hidden p-3 transition-opacity duration-300 lg:block ${fullText ? 'opacity-45' : ''}`}>
                <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-text-primary">Filters</p>
                    <span className="text-[9px] text-slate-500">Clear</span>
                </div>
                <p className="mt-2.5 text-[9px] font-bold uppercase tracking-wide text-slate-400">Scope</p>
                <div className="mt-1 rounded-md border border-card-border px-2 py-1 text-[10px]">
                    <p className="text-slate-600">Offices</p>
                    <p className="text-slate-400">US, EP and WO</p>
                </div>
                <p className="mt-1.5 text-[10px] text-slate-600">Publication type</p>
                <div className="mt-1 flex flex-wrap gap-1">
                    {['All', 'Application', 'Granted', 'Utility model'].map((type, i) => (
                        <span key={type} className={`rounded-md border px-1.5 py-0.5 text-[9px] ${i === 0 ? 'border-primary/30 bg-primary/5 text-primary' : 'border-card-border text-slate-500'}`}>{type}</span>
                    ))}
                </div>
                {SEARCH_FILTERS.slice(1).map(([group, rows]) => (
                    <div key={group} className="mt-2.5">
                        <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{group}</p>
                        <div className="mt-1 space-y-1">
                            {rows.map(([label, value]) => (
                                <div key={label} className="rounded-md border border-card-border px-2 py-1 text-[10px]">
                                    <p className="text-slate-600">{label}</p>
                                    <p className="truncate text-slate-400">{label === 'IPC class' ? 'A61K31' : label === 'Publication date' ? 'From 2016-01-01' : value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                <p className="mt-2.5 text-[9px] leading-snug text-slate-500">
                    {fullText ? 'With full text on, only the publication dates and Expand synonyms apply.' : 'Leave Offices empty to search US, EP and WO.'}
                </p>
            </Panel>
        </div>
    );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   3. Full-text job and results
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function JobView({ step }: { step: number }) {
    const beat = JOB_BEATS[Math.min(step, JOB_BEATS.length - 1)];
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            <Panel className="shrink-0 p-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-[12px] font-bold text-text-primary">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/40 motion-reduce:animate-none" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                            </span>
                            Searching US descriptions
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500">This can take up to three minutes.</p>
                    </div>
                    <span className="shrink-0 rounded-md border border-red-200 px-2 py-0.5 text-[10px] font-semibold text-red-600">Cancel</span>
                </div>
                <div className="mt-2.5 flex items-center gap-2.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <motion.div className="h-full rounded-full bg-primary" initial={false} animate={{ width: beat.width }} transition={{ duration: 0.6, ease: EASE }} />
                    </div>
                    <span className={`w-8 text-right text-[10px] text-slate-600 ${MONO}`}>{beat.elapsed}</span>
                </div>
                <p className={`mt-2 truncate text-[10px] text-slate-500 ${MONO}`}>Searched for: aspirin OR acetylsalicylic acid OR asa, caffeine, acetaminophen OR paracetamol</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Tag>US publications only</Tag>
                    <Tag>From 2016-01-01</Tag>
                    <Tag>Synonyms expanded</Tag>
                    <Tag>Excluding: veterinary</Tag>
                </div>
                <p className="mt-2 text-[10px] text-slate-500">You can keep working while it runs. The results stay available for a day.</p>
            </Panel>
            <ResultsSkeleton count={4} />
        </div>
    );
}

function MatchesView({ step }: { step: number }) {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="text-[12px] font-bold text-text-primary">
                        <span className="sm:hidden">Full-text results</span>
                        <span className="hidden sm:inline">Full-text results (US descriptions)</span>
                    </p>
                    <p className="hidden text-[10px] text-slate-500 sm:block">Ranked by how often and how closely the concepts appear together in each description.</p>
                </div>
                <Tag tone="blue">Top 200 of 15,305 families</Tag>
            </div>
            <div className="mt-2 min-h-0 flex-1 space-y-2 overflow-hidden">
                {MATCHES.map((match, index) => (
                    <motion.article
                        key={match.number}
                        className="rounded-lg border border-card-border bg-white p-2.5 sm:p-3"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: index * 0.12, ease: EASE }}
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                <span className={`text-[10px] font-semibold text-primary sm:text-[11px] ${MONO}`}>{match.number}</span>
                                <Tag tone="blue">US</Tag>
                                <span className="hidden sm:inline-flex"><Tag tone={match.type === 'Granted' ? 'green' : 'gold'}>{match.type}</Tag></span>
                                <span className={`hidden text-[9px] text-slate-500 md:inline ${MONO}`}>Published {match.published}</span>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                                <span className="hidden sm:inline-flex"><MiniButton>Details</MiniButton></span>
                                <span className={`rounded-md transition-shadow duration-300 ${index === 0 && step >= 1 ? 'ring-2 ring-primary/40 ring-offset-1' : ''}`}>
                                    <MiniButton primary={index === 0 && step >= 1}>
                                        <BookOpen className="h-2.5 w-2.5" /> Read
                                    </MiniButton>
                                </span>
                                <span className="hidden md:inline-flex">
                                    <MiniButton>
                                        <Plus className="h-2.5 w-2.5" /> Save
                                    </MiniButton>
                                </span>
                            </div>
                        </div>
                        <p className="mt-1 text-[11px] font-semibold leading-snug text-text-primary sm:text-[12px]">{match.title}</p>
                        <p className="mt-0.5 hidden items-center gap-1 text-[10px] text-slate-600 sm:flex">
                            <Building2 className="h-3 w-3" /> {match.applicant}
                        </p>
                        <div className="mt-1.5 rounded-md border-l-2 border-primary/40 bg-[#fafbfc] px-2.5 py-1.5">
                            <p className="text-[9px] font-semibold text-slate-500">Matched in the description of {match.number}</p>
                            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-700 sm:text-[11px]">
                                <PassageText passage={match.passage} />
                            </p>
                            <p className={`mt-1 hidden flex-wrap gap-x-2.5 text-[9px] text-slate-500 sm:flex ${MONO}`}>
                                {match.hits.map(([term, count]) => (
                                    <span key={term}>
                                        {term} <span className="font-semibold text-text-primary">{count}</span>
                                    </span>
                                ))}
                            </p>
                        </div>
                    </motion.article>
                ))}
            </div>
        </div>
    );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   4. Patent record
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function DetailHeader({ loading }: { loading: boolean }) {
    return (
        <div>
            <p className="truncate text-[10px] text-slate-500">
                Dashboard <span className="text-slate-300">/</span> Prior Art Search <span className="text-slate-300">/</span>{' '}
                <span className="text-slate-700">{PATENT.number}</span>
            </p>
            <div className="mt-1 flex items-center justify-between gap-3">
                <p className={`truncate text-[14px] font-bold text-text-primary sm:text-[17px] ${MONO}`}>{PATENT.number}</p>
                <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden items-center gap-1 text-[10px] text-primary md:inline-flex">
                        <ExternalLink className="h-3 w-3" /> USPTO <span className="text-slate-300">/</span> WIPO <span className="text-slate-300">/</span> Espacenet
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-semibold text-white">
                        <Plus className="h-3 w-3" /> Save as Prior Art
                    </span>
                </div>
            </div>
            <Panel className="mt-2 p-2.5 sm:p-3">
                {loading ? (
                    <div>
                        <Skeleton className="h-3.5 w-3/5" />
                        <Skeleton className="mt-2 h-2.5 w-2/5" />
                        <Skeleton className="mt-1.5 h-2.5 w-1/2" />
                    </div>
                ) : (
                    <div className="flex items-start gap-2.5">
                        <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-card-border text-slate-500 sm:flex">
                            <FileText className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[12px] font-bold text-text-primary sm:text-[13px]">{PATENT.title}</p>
                            <p className={`mt-0.5 flex flex-wrap items-center gap-1.5 text-[9px] text-slate-500 ${MONO}`}>
                                {PATENT.number} · US · A1 · Application <Tag tone="green">Active</Tag>
                            </p>
                            <p className="mt-0.5 text-[10px] text-slate-500">Published 2022-01-27 · Filed 2021-07-14 · Priority 2020-07-15</p>
                        </div>
                        <div className="hidden shrink-0 gap-3 border-l border-card-border pl-3 text-[10px] lg:flex">
                            {[['Cited by', '12'], ['Family', '7'], ['Compounds', '10'], ['Trials', '5']].map(([label, value]) => (
                                <div key={label} className="text-center">
                                    <p className={`text-[13px] font-bold text-text-primary ${MONO}`}>{value}</p>
                                    <p className="text-slate-500">{label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Panel>
        </div>
    );
}

function DetailView({ step }: { step: number }) {
    const tab = tabForStep(step);
    if (step === 0) {
        return (
            <div className="flex min-h-0 flex-1 flex-col gap-2.5">
                <div className="flex shrink-0 gap-3 overflow-hidden border-b border-card-border pb-2 sm:gap-4">
                    {['w-12', 'w-10', 'w-14', 'w-12', 'w-20', 'w-14', 'w-16'].map((width, i) => (
                        <Skeleton key={i} className={`h-3 shrink-0 ${width} ${i === 4 ? 'hidden md:block' : ''}`} />
                    ))}
                </div>
                <Panel className="min-h-0 flex-1 overflow-hidden p-3">
                    <Skeleton className="h-3 w-40" />
                    {['w-full', 'w-11/12', 'w-10/12', 'w-full', 'w-9/12', 'w-full', 'w-11/12', 'w-8/12', 'w-full', 'w-10/12', 'w-full', 'w-9/12'].map((width, i) => (
                        <Skeleton key={i} className={`h-2.5 ${width} ${i % 3 === 0 ? 'mt-4' : 'mt-1.5'}`} />
                    ))}
                </Panel>
            </div>
        );
    }
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5">
            <div className="flex shrink-0 justify-between gap-2 overflow-hidden whitespace-nowrap border-b border-card-border text-[9.5px] font-semibold sm:justify-start sm:gap-4 sm:text-[11px]">
                {DETAIL_TABS.map(item => (
                    <span
                        key={item}
                        className={`relative pb-1.5 ${item === tab ? 'text-primary' : 'text-slate-500'} ${item === 'Similar patents' ? 'hidden md:inline' : ''}`}
                    >
                        {item === 'Clinical Trials' ? (
                            <>
                                <span className="sm:hidden">Trials</span>
                                <span className="hidden sm:inline">Clinical Trials</span>
                            </>
                        ) : (
                            item
                        )}
                        {item === tab && (
                            <motion.span layoutId="detail-tab" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary" transition={{ duration: 0.3, ease: EASE }} />
                        )}
                    </span>
                ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={tab}
                    className="flex min-h-0 flex-1 flex-col"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6, transition: { duration: 0.15, ease: EASE } }}
                    transition={{ duration: 0.3, ease: EASE }}
                >
                    {tab === 'Description' && <DescriptionTab atMatch={step >= 2} />}
                    {tab === 'Overview' && <OverviewTab />}
                    {tab === 'Claims' && <ClaimsTab />}
                    {tab === 'Citations' && <CitationsTab />}
                    {tab === 'Compounds' && <CompoundsTab />}
                    {tab === 'Clinical Trials' && <PatentTrialsTab />}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/* A scrolled-away record: content runs past the panel and fades out at the bottom. */
/* Scrolls its content up once the tab has settled, to show what sits below the fold. */
function AutoScroll({ to, children }: { to: string; children: ReactNode }) {
    return (
        <motion.div initial={{ y: '0%' }} animate={{ y: to }} transition={{ duration: 0.9, delay: 0.55, ease: EASE }}>
            {children}
        </motion.div>
    );
}

function ScrollPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <Panel className={`relative min-h-0 flex-1 overflow-hidden ${className}`}>
            {children}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-white" />
        </Panel>
    );
}

function DescriptionTab({ atMatch }: { atMatch: boolean }) {
    return (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_190px] lg:grid-rows-[minmax(0,1fr)]">
            <Panel className="flex min-h-0 flex-col overflow-hidden">
                <div className="shrink-0 border-b border-card-border px-3 py-2">
                    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                        <span className="truncate">Tables, chemical structures and drawings are not shown here.</span>
                        <span className="hidden shrink-0 items-center gap-1 text-primary sm:inline-flex">
                            View original <ExternalLink className="h-3 w-3" />
                        </span>
                    </div>
                    <p className={`mt-1 truncate text-[10px] text-slate-600 ${MONO}`}>
                        In this description: aspirin or acetylsalicylic acid <b className="text-text-primary">64</b> times · acetaminophen <b className="text-text-primary">57</b> times · caffeine <b className="text-text-primary">41</b> times
                    </p>
                </div>
                <div className="relative min-h-0 flex-1 overflow-hidden">
                    <motion.div className="space-y-2.5 px-3 py-3" initial={false} animate={{ y: atMatch ? '-30%' : '0%' }} transition={{ duration: 0.8, ease: EASE }}>
                        <DescriptionSection heading="Field">
                            <Para n="0001">The present disclosure relates to solid oral dosage forms that combine an analgesic, an antipyretic and a stimulant adjuvant, and to methods of making and using them.</Para>
                        </DescriptionSection>
                        <DescriptionSection heading="Background">
                            <Para n="0002">
                                <Hit>Acetylsalicylic acid</Hit> hydrolyses to salicylic acid and acetic acid in the presence of moisture. In combination products the reaction is faster, because <Hit>acetaminophen</Hit> and{' '}
                                <Hit>caffeine</Hit> granules carry residual water into the blend.
                            </Para>
                            <Para n="0003">Bilayer tablets keep the actives apart, but they need a second compression step and a more expensive press, and the layers can separate during packaging.</Para>
                        </DescriptionSection>
                        <DescriptionSection heading="Summary">
                            <Para n="0009">Provided are single-layer tablets in which <Hit>aspirin</Hit> stays stable for at least twelve months, without separating the actives into layers.</Para>
                        </DescriptionSection>
                        <DescriptionSection heading="Detailed description">
                            <Para n="0017">The term "about" means within 10% of the stated value. Percentages are by weight of the tablet unless stated otherwise.</Para>
                            <p
                                className={`rounded-r-md border-l-2 py-1 pl-2.5 text-[11px] leading-relaxed text-slate-700 transition-colors duration-500 ${atMatch ? 'border-primary bg-primary/[0.04] ring-1 ring-primary/20' : 'border-transparent'}`}
                            >
                                <span className={`mr-1 text-slate-400 ${MONO}`}>[0018]</span>
                                In one embodiment, each tablet contains 250 mg of <Hit>acetylsalicylic acid</Hit>, 250 mg of <Hit>acetaminophen</Hit> and 65 mg of <Hit>caffeine</Hit>, compressed with a low-moisture
                                excipient blend so that free salicylic acid stays below 3% after twelve months at 25 degrees C and 60% relative humidity.
                                {atMatch && (
                                    <motion.span className="ml-1.5 inline-flex align-middle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.5 }}>
                                        <Tag tone="blue">Matched passage</Tag>
                                    </motion.span>
                                )}
                            </p>
                            <Para n="0019">The excipient blend comprises microcrystalline cellulose, pregelatinised starch and a stearic acid lubricant. Magnesium stearate is avoided, as it speeds the hydrolysis of <Hit>aspirin</Hit>.</Para>
                            <Para n="0020">Tablets may be film-coated with hydroxypropyl methylcellulose. The coating limits water uptake during storage without delaying disintegration.</Para>
                            <Para n="0021">The granulate is dried to a residual water content below 1.5% before compression. Water content is measured by Karl Fischer titration.</Para>
                            <Para n="0022">The weight ratio of <Hit>aspirin</Hit> to <Hit>caffeine</Hit> is from 3:1 to 5:1. Below 3:1 the tablet tastes bitter; above 5:1 the adjuvant effect of <Hit>caffeine</Hit> is reduced.</Para>
                        </DescriptionSection>
                        <DescriptionSection heading="Examples">
                            <Para n="0034">
                                Example 1. <Hit>Aspirin</Hit>, <Hit>acetaminophen</Hit> and <Hit>caffeine</Hit> were dry-blended and compressed at 12 kN. After 12 months, salicylic acid was 1.8% of the <Hit>aspirin</Hit> content.
                            </Para>
                            <Para n="0035">Example 2. The same blend with 0.5% magnesium stearate reached 4.6% salicylic acid after 12 months, above the limit of claim 6.</Para>
                        </DescriptionSection>
                    </motion.div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-white" />
                </div>
            </Panel>
            <Panel className="hidden min-h-0 overflow-hidden p-3 lg:block">
                <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-text-primary">Jump to section</p>
                    <span className={`text-[9px] text-slate-500 ${MONO}`}>Part 1 of 2</span>
                </div>
                <div className="mt-1.5 space-y-0.5">
                    {DESCRIPTION_SECTIONS.map(([name, start, current]) => (
                        <div
                            key={name}
                            className={`flex items-center justify-between rounded-md px-2 py-1 text-[10px] ${current && atMatch ? 'bg-primary/10 font-semibold text-primary' : 'text-slate-600'}`}
                        >
                            {name}
                            <span className={`text-[9px] text-slate-400 ${MONO}`}>{start}</span>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-[11px] font-bold text-text-primary">Terms in this description</p>
                <div className="mt-1.5 space-y-2">
                    {TERM_COUNTS.map(([term, count, width]) => (
                        <div key={term} className="text-[10px]">
                            <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-slate-600">{term}</span>
                                <span className={`font-semibold text-text-primary ${MONO}`}>{count}</span>
                            </div>
                            <span className="mt-0.5 block h-1 overflow-hidden rounded-full bg-slate-100">
                                <span className={`block h-full rounded-full bg-primary/70 ${width}`} />
                            </span>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-[11px] font-bold text-text-primary">Source</p>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-600">US publication full text, 38 paragraphs and 21 claims. Paragraph numbers follow the published document.</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-md border border-card-border px-2 py-1 text-[10px] font-semibold text-slate-700">
                    <Plus className="h-3 w-3" /> Save passage as prior art
                </span>
            </Panel>
        </div>
    );
}

function DescriptionSection({ heading, children }: { heading: string; children: ReactNode }) {
    return (
        <div className="space-y-1.5">
            <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{heading}</p>
            {children}
        </div>
    );
}

function Para({ n, children }: { n: string; children: ReactNode }) {
    return (
        <p className="text-[11px] leading-relaxed text-slate-600">
            <span className={`mr-1 text-slate-400 ${MONO}`}>[{n}]</span>
            {children}
        </p>
    );
}

function OverviewTab() {
    return (
        <ScrollPanel className="p-3">
            <p className="text-[12px] font-bold text-text-primary">Bibliographic Data</p>
            <div className="mt-2 overflow-hidden rounded-lg border border-card-border">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {BIBLIO.map(([label, value], index) => (
                        <motion.div
                            key={label}
                            className="grid grid-cols-[96px_minmax(0,1fr)] border-b border-card-border text-[10px]"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.25, delay: index * 0.03 }}
                        >
                            <span className="bg-[#fafbfc] px-2 py-1.5 text-slate-500">{label}</span>
                            <span className={`truncate px-2 py-1.5 text-text-primary ${MONO}`}>
                                {label === 'Publication type' ? <Tag tone="blue">Application</Tag> : value}
                            </span>
                        </motion.div>
                    ))}
                </div>
                {BIBLIO_ROWS.map(([label, values]) => (
                    <div key={label} className="grid grid-cols-[96px_minmax(0,1fr)] border-b border-card-border text-[10px] last:border-b-0">
                        <span className="bg-[#fafbfc] px-2 py-1.5 text-slate-500">{label}</span>
                        {values.length > 1 ? (
                            <span className="flex flex-wrap gap-1 px-2 py-1">
                                {values.map(code => <CodeChip key={code}>{code}</CodeChip>)}
                            </span>
                        ) : (
                            <span className="truncate px-2 py-1.5 text-text-primary">{values[0]}</span>
                        )}
                    </div>
                ))}
            </div>
            <p className="mt-3 text-[12px] font-bold text-text-primary">Timeline</p>
            <div className="mt-2 flex items-start text-[10px]">
                {[['Priority Date', '2020-07-15'], ['Filing Date', '2021-07-14'], ['Publication Date', '2022-01-27'], ['Expected expiry', '2041-07-14']].map(([label, date], index) => (
                    <div key={label} className={`flex items-start ${index > 0 ? 'flex-1' : ''}`}>
                        {index > 0 && <span className="mx-2 mt-2 h-px flex-1 bg-primary/30" />}
                        <div className="flex items-start gap-1.5">
                            <span className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${index < 3 ? 'bg-primary text-white' : 'border border-primary/40 bg-white'}`}>
                                {index < 3 && <Check className="h-2.5 w-2.5" />}
                            </span>
                            <div>
                                <p className="font-semibold text-text-primary">{label}</p>
                                <p className={`text-slate-500 ${MONO}`}>{date}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <p className="mt-3 text-[12px] font-bold text-text-primary">Abstract</p>
            <p className="mt-1 rounded-lg border border-card-border p-2.5 text-[11px] leading-relaxed text-slate-600">
                A fixed-dose analgesic tablet combines acetylsalicylic acid, acetaminophen and caffeine in a single layer. A low-moisture excipient blend, free of magnesium stearate, limits hydrolysis of the
                acetylsalicylic acid to salicylic acid during storage, so that free salicylic acid stays below 3% after twelve months at 25 degrees C and 60% relative humidity. Methods of treating acute pain and
                migraine with the tablet are also described.
            </p>
            <p className="mt-3 text-[12px] font-bold text-text-primary">Family Members</p>
            <div className="mt-1.5 overflow-hidden rounded-lg border border-card-border text-[10px]">
                <div className="grid grid-cols-[minmax(0,1fr)_70px_50px_80px] bg-[#fafbfc] px-2.5 py-1 font-semibold text-slate-500">
                    <span>Publication Number</span>
                    <span>Jurisdiction</span>
                    <span>Kind</span>
                    <span>Published</span>
                </div>
                {FAMILY_MEMBERS.map(([number, office, kind, date]) => (
                    <div key={number} className="grid grid-cols-[minmax(0,1fr)_70px_50px_80px] border-t border-card-border px-2.5 py-1">
                        <span className={`truncate text-primary ${MONO}`}>{number}</span>
                        <span className="text-slate-700">{office}</span>
                        <span className={`text-slate-700 ${MONO}`}>{kind}</span>
                        <span className={`text-slate-500 ${MONO}`}>{date}</span>
                    </div>
                ))}
            </div>
        </ScrollPanel>
    );
}

function ClaimsTab() {
    return (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_200px] lg:grid-rows-[minmax(0,1fr)]">
            <ScrollPanel className="p-3">
                <AutoScroll to="-34%">
                <div className="flex items-center gap-2">
                    <p className="text-[12px] font-bold text-text-primary">Claims</p>
                    <Tag>21 claims</Tag>
                    <Tag tone="blue">3 independent</Tag>
                    <span className={`ml-auto hidden text-[9px] text-slate-500 sm:inline ${MONO}`}>Language: en</span>
                </div>
                <div className="relative mt-2.5 space-y-1.5">
                    <span className="absolute top-3 bottom-3 left-2 w-px bg-primary/30" />
                    {CLAIMS.map((claim, index) => (
                        <motion.div
                            key={claim.number}
                            className={`relative ml-5 ${CLAIM_INDENT[claim.depth]} rounded-lg border border-card-border bg-white px-2.5 py-1.5 ${claim.depth === 0 ? 'border-l-[3px] border-l-primary' : 'border-l-2 border-l-violet-300'}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: index * 0.05, ease: EASE }}
                        >
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold text-text-primary">Claim {claim.number}</span>
                                <Tag tone={claim.depth === 0 ? 'blue' : 'default'}>{claim.depth === 0 ? 'Independent' : 'Dependent'}</Tag>
                                {claim.dependsOn && (
                                    <span className="text-[9px] text-slate-500">
                                        depends on <span className="text-primary">Claim {claim.dependsOn}</span>
                                    </span>
                                )}
                            </div>
                            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-600">{claim.text}</p>
                        </motion.div>
                    ))}
                </div>
                </AutoScroll>
            </ScrollPanel>
            <Panel className="hidden min-h-0 overflow-hidden p-3 lg:block">
                <p className="text-[11px] font-bold text-text-primary">Claim structure</p>
                <div className="mt-1.5 space-y-1">
                    {CLAIM_STRUCTURE.map(([claim, kind, dependents]) => (
                        <div key={claim} className="rounded-md border border-card-border px-2 py-1.5 text-[10px]">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-primary">{claim}</span>
                                <span className="text-slate-500">{dependents}</span>
                            </div>
                            <p className="text-slate-600">{kind}</p>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-[11px] font-bold text-text-primary">Compounds in the claims</p>
                <div className="mt-1.5 space-y-1">
                    {CLAIM_COMPOUNDS.map(([name, where]) => (
                        <div key={name} className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="text-slate-700">{name}</span>
                            <span className={`text-[9px] text-slate-500 ${MONO}`}>{where}</span>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-[11px] font-bold text-text-primary">Key limitations</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                    {['Ratio 3:1 to 5:1', '250/250/65 mg', 'Single compressed layer', 'Water below 1.5%', 'Salicylic acid below 3%', 'No magnesium stearate', '85% dissolved in 30 min'].map(item => (
                        <span key={item} className="rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-800">{item}</span>
                    ))}
                </div>
                <span className="mt-3 inline-flex items-center gap-1 rounded-md border border-card-border px-2 py-1 text-[10px] font-semibold text-slate-700">
                    <FileText className="h-3 w-3" /> Copy claims as text
                </span>
            </Panel>
        </div>
    );
}

function CitationsTab() {
    return (
        <ScrollPanel className="p-3">
            {CITATIONS.map((group, groupIndex) => (
                <div key={group.group} className={groupIndex > 0 ? 'mt-3' : ''}>
                    <div className="flex items-center justify-between">
                        <p className="text-[12px] font-bold text-text-primary">{group.group}</p>
                        <span className="text-[10px] font-semibold text-primary">View all</span>
                    </div>
                    <div className="mt-1.5 overflow-hidden rounded-lg border border-card-border">
                        <div className="hidden grid-cols-[130px_minmax(0,1fr)_76px_70px] bg-[#fafbfc] px-2.5 py-1 text-[9px] font-semibold text-slate-500 sm:grid">
                            <span>Publication</span>
                            <span>Title</span>
                            <span>Published</span>
                            <span>Cited by</span>
                        </div>
                        {group.rows.map((row, index) => (
                            <motion.div
                                key={row.number}
                                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-card-border px-2.5 py-1.5 text-[10px] sm:grid-cols-[130px_minmax(0,1fr)_76px_70px]"
                                initial={{ opacity: 0, x: -6 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.22, delay: (groupIndex * 5 + index) * 0.04, ease: EASE }}
                            >
                                <span className={`truncate font-semibold text-primary ${MONO}`}>{row.number}</span>
                                <span className="hidden truncate text-slate-700 sm:block">{row.title}</span>
                                <span className={`hidden text-slate-500 sm:block ${MONO}`}>{row.date}</span>
                                <span><Tag tone={row.by === 'Examiner' ? 'gold' : 'default'}>{row.by}</Tag></span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            ))}
        </ScrollPanel>
    );
}

function CompoundsTab() {
    return (
        <ScrollPanel className="p-3">
            <AutoScroll to="-30%">
            <div className="flex flex-wrap items-center gap-2">
                <p className="text-[12px] font-bold text-text-primary">Disclosed compounds</p>
                <span className="text-[10px] text-slate-500">{COMPOUNDS.length} found in the claims and description</span>
                <span className="ml-auto hidden items-center gap-1 rounded-md border border-card-border px-2 py-0.5 text-[10px] font-semibold text-slate-700 sm:inline-flex">
                    <Search className="h-3 w-3" /> Search by structure
                </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {COMPOUNDS.map((compound, index) => {
                    const use = COMPOUND_USE[compound.name];
                    return (
                        <motion.div
                            key={compound.inchiKey}
                            className="rounded-lg border border-card-border bg-white p-2"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.25, delay: index * 0.04, ease: EASE }}
                        >
                            <div className="flex h-16 items-center justify-center rounded-md bg-[#fafbfc] sm:h-20">
                                <Molecule structure={compound.structure} />
                            </div>
                            <div className="mt-1.5 flex items-center justify-between gap-1">
                                <p className="truncate text-[10px] font-bold text-text-primary">{compound.name}</p>
                                <span className={`text-[9px] text-primary ${MONO}`}>{use?.mentions}x</span>
                            </div>
                            <p className={`truncate text-[8px] text-primary ${MONO}`}>{compound.inchiKey}</p>
                            <p className="mt-0.5 text-[9px] text-slate-500">
                                {compound.formula} · {compound.mw}
                            </p>
                            <p className={`mt-0.5 truncate text-[8px] text-slate-600 ${MONO}`}>{compound.smiles}</p>
                            <span className="mt-1 inline-flex"><Tag>{compound.source}</Tag></span>
                        </motion.div>
                    );
                })}
            </div>
            <p className="mt-3 text-[12px] font-bold text-text-primary">Where each compound appears</p>
            <div className="mt-1.5 overflow-hidden rounded-lg border border-card-border text-[10px]">
                <div className="grid grid-cols-[110px_minmax(0,1fr)_70px] bg-[#fafbfc] px-2.5 py-1 font-semibold text-slate-500 sm:grid-cols-[120px_100px_minmax(0,1fr)_70px]">
                    <span>Compound</span>
                    <span className="hidden sm:block">Claims</span>
                    <span>Description</span>
                    <span>Mentions</span>
                </div>
                {COMPOUNDS.map(compound => {
                    const use = COMPOUND_USE[compound.name];
                    return (
                        <div key={compound.inchiKey} className="grid grid-cols-[110px_minmax(0,1fr)_70px] border-t border-card-border px-2.5 py-1 sm:grid-cols-[120px_100px_minmax(0,1fr)_70px]">
                            <span className="font-semibold text-text-primary">{compound.name}</span>
                            <span className={`hidden text-slate-600 sm:block ${MONO}`}>{use?.claims}</span>
                            <span className={`truncate text-slate-600 ${MONO}`}>{use?.paragraphs}</span>
                            <span className={`text-text-primary ${MONO}`}>{use?.mentions}</span>
                        </div>
                    );
                })}
            </div>
            </AutoScroll>
        </ScrollPanel>
    );
}

function PatentTrialsTab() {
    return (
        <ScrollPanel className="p-3">
            <div className="flex flex-wrap items-center gap-2">
                <p className="text-[12px] font-bold text-text-primary">Clinical trials</p>
                <span className="text-[10px] text-slate-500">5 trials of the disclosed compounds, from ClinicalTrials.gov</span>
            </div>
            <div className="mt-2 hidden gap-2 sm:grid sm:grid-cols-4">
                {[['Recruiting or active', '2'], ['Completed', '2'], ['Results posted', '2'], ['Total enrolment', '1,396']].map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-card-border bg-[#fafbfc] px-2.5 py-1.5">
                        <p className={`text-[13px] font-bold text-text-primary ${MONO}`}>{value}</p>
                        <p className="text-[9px] text-slate-500">{label}</p>
                    </div>
                ))}
            </div>
            <div className="mt-2 space-y-2">
                {TRIALS.map((trial, index) => (
                    <motion.div
                        key={trial.nct}
                        className="rounded-lg border border-card-border px-2.5 py-2"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: index * 0.07, ease: EASE }}
                    >
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`text-[10px] font-semibold text-text-primary ${MONO}`}>{trial.nct}</span>
                            <Tag>{trial.phase}</Tag>
                            <Tag tone={trial.statusTone}>{trial.status}</Tag>
                            {trial.results && <Tag tone="blue">Results posted</Tag>}
                            <span className="ml-auto hidden text-[9px] text-slate-500 md:inline">Linked by: {trial.compounds}</span>
                        </div>
                        <p className="mt-1 truncate text-[11px] font-semibold text-primary">{trial.title}</p>
                        <p className="mt-0.5 truncate text-[10px] text-slate-500">
                            {trial.sponsor} · {trial.conditions}
                        </p>
                        <p className="mt-0.5 hidden truncate text-[10px] text-slate-600 sm:block">
                            <span className="text-slate-500">Interventions:</span> {trial.interventions}
                        </p>
                        <p className={`mt-1 hidden flex-wrap gap-x-3 text-[9px] text-slate-500 md:flex ${MONO}`}>
                            {trial.dates.map(([label, value]) => (
                                <span key={label}>
                                    {label} <span className="text-text-primary">{value}</span>
                                </span>
                            ))}
                        </p>
                    </motion.div>
                ))}
            </div>
        </ScrollPanel>
    );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   5. Papers and trials
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function CorpusSearch({ query, filters, help, apply = false }: { query: string; filters: string[]; help: string; apply?: boolean }) {
    return (
        <Panel className="shrink-0 p-2.5 sm:p-3">
            <div className="flex items-center gap-2">
                <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-card-border bg-white px-2.5">
                    <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span className="truncate text-[11px] font-semibold text-text-primary sm:text-[12px]">{query}</span>
                </div>
                <SearchButton pressed={false} />
            </div>
            <div className="mt-2 hidden flex-wrap items-center gap-1.5 sm:flex">
                {filters.map(filter => (
                    <span key={filter} className="inline-flex items-center gap-1 rounded-md border border-card-border px-2 py-0.5 text-[10px] text-slate-600">
                        {filter}
                        <ChevronDown className="h-2.5 w-2.5 text-slate-400" />
                    </span>
                ))}
                {apply && <span className="rounded-md border border-card-border bg-white px-2 py-0.5 text-[10px] font-semibold text-text-primary">Apply</span>}
            </div>
            <p className="mt-1.5 hidden text-[9px] leading-snug text-slate-500 md:block">{help}</p>
        </Panel>
    );
}

function PapersView({ step }: { step: number }) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            <CorpusSearch
                query="aspirin caffeine"
                filters={['Years', 'Any type', 'Most relevant', 'Open access only', 'Also search abstracts (slower)']}
                help="Searches the titles and authors of journal articles, preprints and other works indexed by OpenAlex. A DOI or PubMed id goes straight to the paper."
            />
            {step === 0 ? (
                <ResultsSkeleton count={4} />
            ) : (
                <div className="flex min-h-0 flex-1 flex-col">
                    <p className="shrink-0 text-[11px] text-slate-500">
                        <span className="font-bold text-text-primary">3,918 papers</span> · OpenAlex data · Showing 1 to 25
                    </p>
                    <div className="mt-2 min-h-0 flex-1 space-y-2 overflow-hidden">
                        {PAPERS.map((paper, index) => (
                            <motion.article
                                key={paper.doi}
                                className="rounded-lg border border-card-border bg-white p-2.5 sm:p-3"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.28, delay: index * 0.08, ease: EASE }}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Tag>{paper.type}</Tag>
                                        {paper.open && <Tag tone="green">Open access</Tag>}
                                    </div>
                                    <AnimatePresence mode="popLayout" initial={false}>
                                        {index === 0 && step >= 2 ? (
                                            <motion.span key="saved" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25, ease: EASE }}>
                                                <Tag tone="green">Saved to family</Tag>
                                            </motion.span>
                                        ) : (
                                            <motion.span key="save" exit={{ opacity: 0, transition: { duration: 0.1 } }} className={`rounded-md ${index === 0 && step === 1 ? 'ring-2 ring-primary/30 ring-offset-1' : ''}`}>
                                                <MiniButton primary={index === 0}>
                                                    <Plus className="h-2.5 w-2.5" /> Save to family
                                                </MiniButton>
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </div>
                                <p className="mt-1 text-[11px] font-semibold leading-snug text-primary sm:text-[12px]">
                                    <PassageText passage={paper.title} />
                                </p>
                                <p className="mt-0.5 truncate text-[10px] text-slate-600">{paper.authors}</p>
                                <p className="hidden truncate text-[10px] italic text-slate-500 sm:block">{paper.source}</p>
                                <p className={`mt-1 hidden flex-wrap gap-x-3 text-[9px] text-slate-500 sm:flex ${MONO}`}>
                                    <span className="text-primary">DOI {paper.doi}</span>
                                    {paper.open && <span className="text-primary">Free copy</span>}
                                    <span className="text-primary">OpenAlex</span>
                                    <span>Cited by {paper.cited}</span>
                                    <span>Matched in the title</span>
                                </p>
                            </motion.article>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function TrialsView({ step }: { step: number }) {
    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            <CorpusSearch
                query="aspirin caffeine migraine"
                filters={['Any phase', 'Any status', 'First posted', 'Most relevant']}
                help="Searches ClinicalTrials.gov records by their titles, summaries, conditions and interventions."
                apply
            />
            {step === 0 ? (
                <ResultsSkeleton count={4} />
            ) : (
                <div className="flex min-h-0 flex-1 flex-col">
                    <p className="shrink-0 text-[11px] text-slate-500">
                        <span className="font-bold text-text-primary">126 trials</span> · ClinicalTrials.gov data
                    </p>
                    <div className="mt-2 min-h-0 flex-1 space-y-2 overflow-hidden">
                        {TRIALS.map((trial, index) => (
                            <motion.article
                                key={trial.nct}
                                className="rounded-lg border border-card-border bg-white p-2.5 sm:p-3"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.28, delay: index * 0.08, ease: EASE }}
                            >
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={`text-[10px] font-semibold text-text-primary ${MONO}`}>{trial.nct}</span>
                                    <Tag>{trial.phase}</Tag>
                                    <Tag tone={trial.statusTone}>{trial.status}</Tag>
                                    {trial.results && <Tag tone="blue">Results posted</Tag>}
                                </div>
                                <p className="mt-1 text-[11px] font-semibold leading-snug text-primary sm:text-[12px]">{trial.title}</p>
                                <p className="mt-0.5 text-[10px] text-slate-500">{trial.sponsor}</p>
                                <p className="mt-0.5 truncate text-[10px] text-slate-600">
                                    <span className="text-slate-500">Conditions:</span> {trial.conditions}
                                </p>
                                <p className="hidden truncate text-[10px] text-slate-600 sm:block">
                                    <span className="text-slate-500">Interventions:</span> {trial.interventions}
                                </p>
                                <p className={`mt-1 hidden flex-wrap gap-x-3 text-[9px] text-slate-500 md:flex ${MONO}`}>
                                    {trial.dates.map(([label, value]) => (
                                        <span key={label}>
                                            {label} <span className="text-text-primary">{value}</span>
                                        </span>
                                    ))}
                                </p>
                                <p className="mt-1 hidden items-center gap-1 text-[9px] text-slate-500 sm:flex">
                                    <span className="inline-flex items-center gap-0.5 text-primary">
                                        ClinicalTrials.gov <ExternalLink className="h-2.5 w-2.5" />
                                    </span>
                                    · Matched in the title, summary, conditions, interventions
                                </p>
                            </motion.article>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Shared pieces
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function Panel({ className = '', children }: { className?: string; children: ReactNode }) {
    return <div className={`rounded-xl border border-card-border bg-white shadow-sm ${className}`}>{children}</div>;
}

function ModeSelect() {
    return (
        <span className="hidden h-8 shrink-0 items-center gap-1 rounded-lg border border-card-border bg-white px-2.5 text-[11px] font-semibold text-text-primary sm:inline-flex">
            Title + Abstract <ChevronDown className="h-3 w-3 text-slate-400" />
        </span>
    );
}

function TextBuilderToggle({ builder }: { builder: boolean }) {
    return (
        <span className="hidden h-8 shrink-0 items-center rounded-lg border border-card-border bg-white p-0.5 text-[10px] font-semibold md:inline-flex">
            {(['Text', 'Builder'] as const).map(item => {
                const active = (item === 'Builder') === builder;
                return (
                    <span key={item} className={`relative rounded-md px-2 py-1 ${active ? 'text-primary' : 'text-slate-500'}`}>
                        {active && <motion.span layoutId="text-builder" className="absolute inset-0 rounded-md bg-primary/10" transition={{ duration: 0.3, ease: EASE }} />}
                        <span className="relative">{item}</span>
                    </span>
                );
            })}
        </span>
    );
}

function SearchButton({ pressed, ring = false }: { pressed: boolean; ring?: boolean }) {
    return (
        <motion.span
            className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-primary px-3 text-[11px] font-bold text-white transition-shadow duration-300 ${ring ? 'ring-2 ring-primary/30 ring-offset-2' : ''}`}
            animate={pressed ? { scale: [1, 0.94, 1] } : { scale: 1 }}
            transition={{ duration: 0.3, ease: EASE }}
        >
            <Search className="h-3 w-3" /> Search
        </motion.span>
    );
}

function SwitchRow({ label, on }: { label: string; on: boolean }) {
    return (
        <span className="flex items-center gap-2 text-[10px] text-slate-700">
            <span className={`relative inline-flex h-3.5 w-6 shrink-0 rounded-full transition-colors duration-300 ${on ? 'bg-primary' : 'bg-slate-300'}`}>
                <span className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white shadow transition-transform duration-300 ${on ? 'translate-x-3' : 'translate-x-0.5'}`} />
            </span>
            {label}
        </span>
    );
}

function MiniButton({ primary = false, children }: { primary?: boolean; children: ReactNode }) {
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors duration-300 ${primary ? 'bg-primary text-white' : 'border border-card-border bg-white text-slate-700'}`}
        >
            {children}
        </span>
    );
}

function Chip({ label, value }: { label: string; value: string }) {
    return (
        <span className="inline-flex items-center gap-1 rounded-md border border-card-border bg-white px-1.5 py-0.5 text-[9px] text-slate-500">
            {label} <span className="font-semibold text-text-primary">{value}</span>
        </span>
    );
}

function CodeChip({ children }: { children: ReactNode }) {
    return <span className={`rounded bg-primary/5 px-1.5 py-0.5 text-[9px] text-primary ${MONO}`}>{children}</span>;
}

const TAG_TONES: Record<TagTone, string> = {
    default: 'border-card-border bg-slate-50 text-slate-600',
    green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    gold: 'border-amber-200 bg-amber-50 text-amber-700',
    blue: 'border-indigo-200 bg-indigo-50 text-primary',
    red: 'border-red-200 bg-red-50 text-red-700',
};

function Tag({ tone = 'default', children }: { tone?: TagTone; children: ReactNode }) {
    return <span className={`inline-flex items-center whitespace-nowrap rounded border px-1.5 py-px text-[9px] font-semibold ${TAG_TONES[tone]}`}>{children}</span>;
}

function Hit({ children }: { children: ReactNode }) {
    return <mark className="rounded-sm bg-primary/10 px-0.5 text-primary">{children}</mark>;
}

function PassageText({ passage }: { passage: Passage }) {
    return (
        <>
            {passage.map((part, index) => (part.hit ? <Hit key={index}>{part.text}</Hit> : <span key={index}>{part.text}</span>))}
        </>
    );
}

function Skeleton({ className }: { className: string }) {
    return <span className={`mockup-skeleton block rounded ${className}`} />;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Compounds (shared with the Drug-Discovery still)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

type StructureId = 'aspirin' | 'salicylic' | 'paracetamol' | 'ibuprofen' | 'caffeine' | 'aminophenol' | 'acetic' | 'theophylline' | 'theobromine' | 'paraxanthine';

interface CompoundItem {
    name: string;
    structure: StructureId;
    inchiKey: string;
    formula: string;
    mw: string;
    smiles: string;
    source: string;
}

const COMPOUNDS: CompoundItem[] = [
    { name: 'Aspirin', structure: 'aspirin', inchiKey: 'BSYNRYMUTXBXSQ-UHFFFAOYSA-N', formula: 'C9H8O4', mw: '180.16 g/mol', smiles: 'CC(=O)Oc1ccccc1C(=O)O', source: 'Claim 1' },
    { name: 'Acetaminophen', structure: 'paracetamol', inchiKey: 'RZVAJINKPMORJF-UHFFFAOYSA-N', formula: 'C8H9NO2', mw: '151.16 g/mol', smiles: 'CC(=O)Nc1ccc(O)cc1', source: 'Claim 1' },
    { name: 'Caffeine', structure: 'caffeine', inchiKey: 'RYYVLZVUVIJVGH-UHFFFAOYSA-N', formula: 'C8H10N4O2', mw: '194.19 g/mol', smiles: 'Cn1cnc2c1c(=O)n(C)c(=O)n2C', source: 'Claim 1' },
    { name: 'Salicylic acid', structure: 'salicylic', inchiKey: 'YGSDEFSMJLZEOE-UHFFFAOYSA-N', formula: 'C7H6O3', mw: '138.12 g/mol', smiles: 'O=C(O)c1ccccc1O', source: 'Claim 6' },
    { name: 'Ibuprofen', structure: 'ibuprofen', inchiKey: 'HEFNNWSXXWATRW-UHFFFAOYSA-N', formula: 'C13H18O2', mw: '206.28 g/mol', smiles: 'CC(C)Cc1ccc(cc1)C(C)C(=O)O', source: 'Description ¶ [0031]' },
    { name: '4-Aminophenol', structure: 'aminophenol', inchiKey: 'PLIKAWJENQZMHA-UHFFFAOYSA-N', formula: 'C6H7NO', mw: '109.13 g/mol', smiles: 'Nc1ccc(O)cc1', source: 'Claim 7' },
    { name: 'Acetic acid', structure: 'acetic', inchiKey: 'QTBSBXVTEAMEQO-UHFFFAOYSA-N', formula: 'C2H4O2', mw: '60.05 g/mol', smiles: 'CC(=O)O', source: 'Description ¶ [0002]' },
    { name: 'Theophylline', structure: 'theophylline', inchiKey: 'ZFXYFBGIUFBOJW-UHFFFAOYSA-N', formula: 'C7H8N4O2', mw: '180.16 g/mol', smiles: 'Cn1c(=O)c2[nH]cnc2n(C)c1=O', source: 'Description ¶ [0028]' },
    { name: 'Theobromine', structure: 'theobromine', inchiKey: 'YAPQBXQYLJRXSA-UHFFFAOYSA-N', formula: 'C7H8N4O2', mw: '180.16 g/mol', smiles: 'Cn1cnc2c1c(=O)[nH]c(=O)n2C', source: 'Description ¶ [0028]' },
    { name: 'Paraxanthine', structure: 'paraxanthine', inchiKey: 'QUNWUDVFRNGTCO-UHFFFAOYSA-N', formula: 'C7H8N4O2', mw: '180.16 g/mol', smiles: 'Cn1cnc2c1c(=O)n(C)c(=O)[nH]2', source: 'Description ¶ [0028]' },
];

/* A still frame of the compounds view for the Drug-Discovery section: three
   disclosed compounds and one linked trial, readable at every width. The
   record is illustrative, like the rest of the mockup. */
const STILL_COMPOUNDS = [COMPOUNDS[0], COMPOUNDS[1], COMPOUNDS[2]];

export function CompoundsTrialsStill() {
    return (
        <div className="overflow-hidden rounded-xl border border-card-border bg-white shadow-sm [font-family:var(--font-body)]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-card-border px-4 py-3 sm:px-5">
                <p className="text-sm font-semibold text-text-primary">Disclosed compounds</p>
                <p className="text-xs text-text-secondary">3 of {COMPOUNDS.length} shown · from claims and description</p>
            </div>
            <ul className="grid grid-cols-1 divide-y divide-card-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {STILL_COMPOUNDS.map((compound) => (
                    <li key={compound.inchiKey} className="flex items-center gap-3 px-4 py-3 sm:flex-col sm:items-start sm:px-5 sm:py-4">
                        <div className="flex h-16 w-20 shrink-0 items-center justify-center sm:h-20 sm:w-full">
                            <Molecule structure={compound.structure} />
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-text-primary">{compound.name}</p>
                            <p className="mt-0.5 truncate text-xs font-semibold text-primary [font-family:var(--font-mono)]">{compound.inchiKey}</p>
                            <p className="mt-1 text-xs text-text-secondary">{compound.formula} · {compound.mw} · {compound.source}</p>
                        </div>
                    </li>
                ))}
            </ul>
            <div className="border-t border-card-border px-4 py-3 sm:px-5">
                <p className="text-sm font-semibold text-text-primary">Linked clinical trials</p>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-5">
                    <div className="min-w-0">
                        <dt className="text-text-secondary">Trial</dt>
                        <dd className="mt-0.5 truncate font-semibold text-primary [font-family:var(--font-mono)]">NCT06418253</dd>
                    </div>
                    <div>
                        <dt className="text-text-secondary">Phase</dt>
                        <dd className="mt-0.5 text-text-primary">Phase 2</dd>
                    </div>
                    <div>
                        <dt className="text-text-secondary">Status</dt>
                        <dd className="mt-0.5 text-text-primary">Recruiting</dd>
                    </div>
                    <div className="min-w-0">
                        <dt className="text-text-secondary">Sponsor</dt>
                        <dd className="mt-0.5 truncate text-text-primary">Northstar Pharma</dd>
                    </div>
                    <div className="min-w-0">
                        <dt className="text-text-secondary">Indication</dt>
                        <dd className="mt-0.5 truncate text-text-primary">Migraine</dd>
                    </div>
                </dl>
            </div>
        </div>
    );
}

type BondKind = 1 | 2 | 'r2' | 'r2p';
type Atom = readonly [number, number, string?];

interface Structure {
    atoms: readonly Atom[];
    bonds: readonly (readonly [number, number, BondKind])[];
    rings: readonly (readonly [number, number])[];
}

/* Skeletal formulas drawn from each compound's real connectivity, laid out
   with a 15-unit bond length in a 140 x 90 box. 'r2' is a ring double bond,
   drawn with an inner line toward the nearest ring centre; 'r2p' points the
   inner line at the last ring listed (the five-membered ring of caffeine). */
const STRUCTURES: Record<StructureId, Structure> = {
    aspirin: {
        atoms: [
            [72.0, 39.0],
            [85.0, 46.5],
            [85.0, 61.5],
            [72.0, 69.0],
            [59.0, 61.5],
            [59.0, 46.5],
            [72.0, 24.0],
            [59.0, 16.5, 'O'],
            [85.0, 16.5, 'OH'],
            [46.0, 39.0, 'O'],
            [33.0, 46.5],
            [33.0, 61.5, 'O'],
            [20.0, 39.0],
        ],
        bonds: [[0, 1, 'r2'], [1, 2, 1], [2, 3, 'r2'], [3, 4, 1], [4, 5, 'r2'], [5, 0, 1], [0, 6, 1], [6, 7, 2], [6, 8, 1], [5, 9, 1], [9, 10, 1], [10, 11, 2], [10, 12, 1]],
        rings: [[72, 54]],
    },
    salicylic: {
        atoms: [
            [66.0, 39.0],
            [79.0, 46.5],
            [79.0, 61.5],
            [66.0, 69.0],
            [53.0, 61.5],
            [53.0, 46.5],
            [66.0, 24.0],
            [53.0, 16.5, 'O'],
            [79.0, 16.5, 'OH'],
            [40.0, 39.0, 'OH'],
        ],
        bonds: [[0, 1, 'r2'], [1, 2, 1], [2, 3, 'r2'], [3, 4, 1], [4, 5, 'r2'], [5, 0, 1], [0, 6, 1], [6, 7, 2], [6, 8, 1], [5, 9, 1]],
        rings: [[66, 54]],
    },
    paracetamol: {
        atoms: [
            [99.0, 48.0],
            [91.5, 61.0],
            [76.5, 61.0],
            [69.0, 48.0],
            [76.5, 35.0],
            [91.5, 35.0],
            [114.0, 48.0, 'OH'],
            [54.0, 48.0, 'NH'],
            [41.0, 40.5],
            [41.0, 25.5, 'O'],
            [28.0, 48.0],
        ],
        bonds: [[0, 1, 'r2'], [1, 2, 1], [2, 3, 'r2'], [3, 4, 1], [4, 5, 'r2'], [5, 0, 1], [0, 6, 1], [3, 7, 1], [7, 8, 1], [8, 9, 2], [8, 10, 1]],
        rings: [[84, 48]],
    },
    ibuprofen: {
        atoms: [
            [79.0, 44.0],
            [71.5, 57.0],
            [56.5, 57.0],
            [49.0, 44.0],
            [56.5, 31.0],
            [71.5, 31.0],
            [92.0, 51.5],
            [92.0, 66.5],
            [105.0, 44.0],
            [105.0, 29.0, 'O'],
            [118.0, 51.5, 'OH'],
            [36.0, 51.5],
            [23.0, 44.0],
            [10.0, 51.5],
            [23.0, 29.0],
        ],
        bonds: [[0, 1, 'r2'], [1, 2, 1], [2, 3, 'r2'], [3, 4, 1], [4, 5, 'r2'], [5, 0, 1], [0, 6, 1], [6, 7, 1], [6, 8, 1], [8, 9, 2], [8, 10, 1], [3, 11, 1], [11, 12, 1], [12, 13, 1], [12, 14, 1]],
        rings: [[64, 44]],
    },
    caffeine: {
        atoms: [
            [58.0, 31.0],
            [71.0, 38.5],
            [71.0, 53.5],
            [58.0, 61.0, 'N'],
            [45.0, 53.5],
            [45.0, 38.5, 'N'],
            [85.3, 33.9, 'N'],
            [94.1, 46.0],
            [85.3, 58.1, 'N'],
            [58.0, 16.0, 'O'],
            [32.0, 61.0, 'O'],
            [32.0, 31.0],
            [58.0, 76.0],
            [89.9, 19.6],
        ],
        bonds: [[0, 1, 1], [1, 2, 'r2'], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1], [1, 6, 1], [6, 7, 1], [7, 8, 'r2p'], [8, 2, 1], [0, 9, 2], [4, 10, 2], [5, 11, 1], [3, 12, 1], [6, 13, 1]],
        rings: [[58, 46], [81.3, 46.0]],
    },
    aminophenol: {
        atoms: [
            [99.0, 48.0],
            [91.5, 61.0],
            [76.5, 61.0],
            [69.0, 48.0],
            [76.5, 35.0],
            [91.5, 35.0],
            [114.0, 48.0, 'OH'],
            [54.0, 48.0, 'H2N'],
        ],
        bonds: [[0, 1, 'r2'], [1, 2, 1], [2, 3, 'r2'], [3, 4, 1], [4, 5, 'r2'], [5, 0, 1], [0, 6, 1], [3, 7, 1]],
        rings: [[84, 48]],
    },
    acetic: {
        atoms: [
            [57.0, 52.0],
            [70.0, 44.5],
            [70.0, 29.5, 'O'],
            [83.0, 52.0, 'OH'],
        ],
        bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1]],
        rings: [],
    },
    theophylline: {
        /* Caffeine's layout with the hydrogen-bearing nitrogen relabelled and its methyl removed. */
        atoms: [
            [58.0, 31.0],
            [71.0, 38.5],
            [71.0, 53.5],
            [58.0, 61.0, 'N'],
            [45.0, 53.5],
            [45.0, 38.5, 'N'],
            [85.3, 33.9, 'NHu'],
            [94.1, 46.0],
            [85.3, 58.1, 'N'],
            [58.0, 16.0, 'O'],
            [32.0, 61.0, 'O'],
            [32.0, 31.0],
            [58.0, 76.0],
            [89.9, 19.6],
        ],
        bonds: [[0, 1, 1], [1, 2, 'r2'], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1], [1, 6, 1], [6, 7, 1], [7, 8, 'r2p'], [8, 2, 1], [0, 9, 2], [4, 10, 2], [5, 11, 1], [3, 12, 1]],
        rings: [[58, 46], [81.3, 46.0]],
    },
    theobromine: {
        /* Caffeine's layout with the hydrogen-bearing nitrogen relabelled and its methyl removed. */
        atoms: [
            [58.0, 31.0],
            [71.0, 38.5],
            [71.0, 53.5],
            [58.0, 61.0, 'N'],
            [45.0, 53.5],
            [45.0, 38.5, 'HN'],
            [85.3, 33.9, 'N'],
            [94.1, 46.0],
            [85.3, 58.1, 'N'],
            [58.0, 16.0, 'O'],
            [32.0, 61.0, 'O'],
            [32.0, 31.0],
            [58.0, 76.0],
            [89.9, 19.6],
        ],
        bonds: [[0, 1, 1], [1, 2, 'r2'], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1], [1, 6, 1], [6, 7, 1], [7, 8, 'r2p'], [8, 2, 1], [0, 9, 2], [4, 10, 2], [3, 12, 1], [6, 13, 1]],
        rings: [[58, 46], [81.3, 46.0]],
    },
    paraxanthine: {
        /* Caffeine's layout with the hydrogen-bearing nitrogen relabelled and its methyl removed. */
        atoms: [
            [58.0, 31.0],
            [71.0, 38.5],
            [71.0, 53.5],
            [58.0, 61.0, 'NH'],
            [45.0, 53.5],
            [45.0, 38.5, 'N'],
            [85.3, 33.9, 'N'],
            [94.1, 46.0],
            [85.3, 58.1, 'N'],
            [58.0, 16.0, 'O'],
            [32.0, 61.0, 'O'],
            [32.0, 31.0],
            [58.0, 76.0],
            [89.9, 19.6],
        ],
        bonds: [[0, 1, 1], [1, 2, 'r2'], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1], [1, 6, 1], [6, 7, 1], [7, 8, 'r2p'], [8, 2, 1], [0, 9, 2], [4, 10, 2], [5, 11, 1], [6, 13, 1]],
        rings: [[58, 46], [81.3, 46.0]],
    },
};

const ATOM_COLOR: Record<string, string> = { O: '#dc2626', OH: '#dc2626', N: '#1d4ed8', NH: '#1d4ed8', NHu: '#1d4ed8', HN: '#1d4ed8', H2N: '#1d4ed8' };

function Molecule({ structure }: { structure: StructureId }) {
    const { atoms, bonds, rings } = STRUCTURES[structure];
    const lines: ReactNode[] = [];

    bonds.forEach(([i, j, kind], index) => {
        const [x1, y1, l1] = atoms[i];
        const [x2, y2, l2] = atoms[j];
        const length = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / length;
        const uy = (y2 - y1) / length;
        const ax = x1 + ux * (l1 ? 6.5 : 0);
        const ay = y1 + uy * (l1 ? 6.5 : 0);
        const bx = x2 - ux * (l2 ? 6.5 : 0);
        const by = y2 - uy * (l2 ? 6.5 : 0);

        if (kind === 2) {
            for (const side of [1, -1]) {
                const ox = -uy * 1.8 * side;
                const oy = ux * 1.8 * side;
                lines.push(<line key={`${index}${side}`} x1={ax + ox} y1={ay + oy} x2={bx + ox} y2={by + oy} />);
            }
            return;
        }
        lines.push(<line key={index} x1={ax} y1={ay} x2={bx} y2={by} />);
        if (kind === 'r2' || kind === 'r2p') {
            const mx = (ax + bx) / 2;
            const my = (ay + by) / 2;
            const centre =
                kind === 'r2p'
                    ? rings[rings.length - 1]
                    : rings.reduce((best, ring) => (Math.hypot(ring[0] - mx, ring[1] - my) < Math.hypot(best[0] - mx, best[1] - my) ? ring : best));
            let px = -uy;
            let py = ux;
            if ((centre[0] - mx) * px + (centre[1] - my) * py < 0) {
                px = -px;
                py = -py;
            }
            lines.push(
                <line
                    key={`${index}in`}
                    x1={ax + px * 3.6 + ux * 2.6}
                    y1={ay + py * 3.6 + uy * 2.6}
                    x2={bx + px * 3.6 - ux * 2.6}
                    y2={by + py * 3.6 - uy * 2.6}
                />,
            );
        }
    });

    const labels = atoms.flatMap(([x, y, label], index) => {
        if (!label) return [];
        const fill = ATOM_COLOR[label] ?? '#111827';
        if (label === 'NH') {
            return [
                <text key={index} x={x} y={y} fill={fill} fontSize="12" textAnchor="middle" dominantBaseline="central">N</text>,
                <text key={`${index}h`} x={x} y={y + 11} fill={fill} fontSize="10" textAnchor="middle" dominantBaseline="central">H</text>,
            ];
        }
        if (label === 'NHu') {
            return [
                <text key={index} x={x} y={y} fill={fill} fontSize="12" textAnchor="middle" dominantBaseline="central">N</text>,
                <text key={`${index}h`} x={x} y={y - 11} fill={fill} fontSize="10" textAnchor="middle" dominantBaseline="central">H</text>,
            ];
        }
        if (label === 'HN' || label === 'H2N') {
            /* Write the hydrogens to the left so the N stays on the atom. */
            return [
                <text key={index} x={x + 4.3} y={y} fill={fill} fontSize="12" textAnchor="end" dominantBaseline="central">
                    {label === 'HN' ? 'HN' : <>H<tspan fontSize="8" dy="3">2</tspan><tspan dy="-3">N</tspan></>}
                </text>,
            ];
        }
        if (label === 'OH') {
            /* Keep the O on the atom and write the H away from its bond. */
            const bond = bonds.find(([i, j]) => i === index || j === index);
            const neighbour = bond ? atoms[bond[0] === index ? bond[1] : bond[0]] : undefined;
            const fromRight = neighbour !== undefined && neighbour[0] > x + 1;
            return [
                <text key={index} x={fromRight ? x + 4.3 : x - 4.3} y={y} fill={fill} fontSize="12" textAnchor={fromRight ? 'end' : 'start'} dominantBaseline="central">
                    {fromRight ? 'HO' : 'OH'}
                </text>,
            ];
        }
        return [<text key={index} x={x} y={y} fill={fill} fontSize="12" textAnchor="middle" dominantBaseline="central">{label}</text>];
    });

    return (
        <svg viewBox="0 0 140 90" className="h-full w-full" aria-hidden="true">
            <g stroke="#111827" strokeWidth="1.8" strokeLinecap="round">{lines}</g>
            <g fontFamily="Arial, sans-serif">{labels}</g>
        </svg>
    );
}
