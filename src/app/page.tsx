import type { Metadata } from 'next';
import { Departures } from '@/components/motion/Departures';
import { DayClock } from '@/components/layout/DayClock';
import { PoseTrack } from '@/experience/figure/FigureSection';
import { SceneTrack } from '@/experience/sand/SandSection';
import { Concerns } from '@/features/home/Concerns';
import { Doctors } from '@/features/home/Doctors';
import { FirstVisit } from '@/features/home/FirstVisit';
import { Hero } from '@/features/home/Hero';
import { Manifesto } from '@/features/home/Manifesto';
import { ProofGallery } from '@/features/home/ProofGallery';
import { Results } from '@/features/home/Results';
import { Treatments } from '@/features/home/Treatments';
import { Visit } from '@/features/home/Visit';
import { Voices } from '@/features/home/Voices';
import { pageMetadata, SITE_DESCRIPTION, SITE_TITLE } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Concerns />
      <Treatments />
      <Results />
      <ProofGallery />
      <Voices />
      <Doctors />
      <FirstVisit />
      <Visit />
      <PoseTrack />
      <SceneTrack />
      <Departures />
      <DayClock />
    </>
  );
}
