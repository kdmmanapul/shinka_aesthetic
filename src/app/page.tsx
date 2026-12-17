import type { Metadata } from 'next';
import { PageTurn } from '@/components/motion/PageTurn';
import { Concerns } from '@/features/home/Concerns';
import { Doctors } from '@/features/home/Doctors';
import { Hero } from '@/features/home/Hero';
import { Results } from '@/features/home/Results';
import { Treatments } from '@/features/home/Treatments';
import { Visit } from '@/features/home/Visit';
import { Voices } from '@/features/home/Voices';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return (
    <>
      <PageTurn />
      <Hero />
      <Concerns />
      <Treatments />
      <Results />
      <Voices />
      <Doctors />
      <Visit />
    </>
  );
}
