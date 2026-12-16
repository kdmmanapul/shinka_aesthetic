import type { Metadata } from 'next';
import { Departures } from '@/components/motion/Departures';
import { DayClock } from '@/components/layout/DayClock';
import { PoseTrack } from '@/experience/figure/FigureSection';
import { SceneTrack } from '@/experience/sand/SandSection';
import { Concerns } from '@/features/home/Concerns';
import { Doctors } from '@/features/home/Doctors';
import { Hero } from '@/features/home/Hero';
import { Manifesto } from '@/features/home/Manifesto';
import { Results } from '@/features/home/Results';
import { Treatments } from '@/features/home/Treatments';
import { Visit } from '@/features/home/Visit';
import { Voices } from '@/features/home/Voices';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Concerns />
      <Treatments />
      <Results />
      <Voices />
      <Doctors />
      <Visit />
      <PoseTrack />
      <SceneTrack />
      <Departures />
      <DayClock />
    </>
  );
}
