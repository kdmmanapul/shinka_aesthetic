import type { Metadata } from 'next';
import { Closing } from '@/components/Closing';
import { Concerns } from '@/features/home/Concerns';
import { Doctors } from '@/features/home/Doctors';
import { Hero } from '@/features/home/Hero';
import { Position } from '@/features/home/Position';
import { Results } from '@/features/home/Results';
import { Reviews } from '@/features/home/Reviews';
import { Treatments } from '@/features/home/Treatments';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return (
    <>
      <Hero />
      <Position />
      <Concerns />
      <Treatments />
      <Results />
      <Reviews />
      <Doctors />
      <Closing />
    </>
  );
}
