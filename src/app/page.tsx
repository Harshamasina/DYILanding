import { Suspense } from 'react';
import { HeroSection } from '@/components/sections/HeroSection';
import { FeaturesSection } from '@/components/sections/FeaturesSection';
import { DemoVideoSection } from '@/components/sections/DemoVideoSection';
import { ImportSection } from '@/components/sections/ImportSection';
import { SearchSection } from '@/components/sections/SearchSection';
import { AiDraftingSection } from '@/components/sections/AiDraftingSection';
import { OfficeActionSection } from '@/components/sections/OfficeActionSection';
import { ComplianceRibbon } from '@/components/ui/ComplianceRibbon';
import { SecuritySection } from '@/components/sections/SecuritySection';
import { FaqSection } from '@/components/sections/FaqSection';
import { CtaSection } from '@/components/sections/CtaSection';
import { HomeJsonLd } from '@/components/seo/HomeJsonLd';

/* The hero is rendered straight into the page, so the h1, hero copy and
   buttons are in the exported HTML where a reader without JavaScript sees
   them. Every section below it sits in its own Suspense boundary: React
   hydrates each boundary as a separate task, which keeps the long homepage
   from hydrating in one blocking pass (measured: about a third of the
   blocking time). The cost is that the export writes those sections after
   the footer and an inline script moves them into place, so do not wrap the
   hero, and do not add a loading.tsx (it puts a spinner in every page's
   HTML ahead of the content). */
export default function HomePage() {
    return (
        <main id="main-content">
            <HomeJsonLd />
            <HeroSection />
            <Suspense>
                <DemoVideoSection />
            </Suspense>
            <Suspense>
                <FeaturesSection />
            </Suspense>
            <Suspense>
                <SearchSection />
            </Suspense>
            <Suspense>
                <AiDraftingSection />
            </Suspense>
            <Suspense>
                <OfficeActionSection />
            </Suspense>
            <Suspense>
                <ImportSection />
            </Suspense>
            <Suspense>
                <ComplianceRibbon />
            </Suspense>
            <Suspense>
                <SecuritySection />
            </Suspense>
            <Suspense>
                <FaqSection />
            </Suspense>
            <Suspense>
                <CtaSection />
            </Suspense>
        </main>
    );
}
