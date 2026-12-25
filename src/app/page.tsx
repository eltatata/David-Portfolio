import React from 'react';
import dynamic from 'next/dynamic';
import { AsciiStage } from '@/components/ascii/ascii-stage';
import { Navbar } from '@/components/navbar/navbar';
import { Hero } from '@/components/sections/hero';
import { Experience } from '@/components/sections/experience';
import { Projects } from '@/components/sections/projects';
import { Contact } from '@/components/sections/contact';
import { SHOW_DAVID_AI } from '@/lib/sections';

const DavidAI = SHOW_DAVID_AI
  ? dynamic(() =>
      import('@/components/sections/david-ai').then((m) => m.DavidAI),
    )
  : null;

export default function Portfolio() {
  return (
    <>
      <AsciiStage />
      <Navbar />

      <main id="main" className="relative">
        <Hero />
        <Experience />
        <Projects />
        {DavidAI ? <DavidAI /> : null}
        <Contact />
      </main>
    </>
  );
}
