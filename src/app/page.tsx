import React from 'react';
import { Navbar } from '@/components/navbar/navbar';
import { Hero } from '@/components/sections/hero';
import { Experience } from '@/components/sections/experience';
import { Projects } from '@/components/sections/projects';
import { DavidAI } from '@/components/sections/david-ai';
import { Contact } from '@/components/sections/contact';
import { Footer } from '@/components/sections/footer';

export default function Portfolio() {
  return (
    <>
      <Navbar />

      <main id="main">
        <Hero />
        <Experience />
        <Projects />
        <DavidAI />
        <div className="on-brand grain relative">
          <Contact />
          <Footer />
        </div>
      </main>
    </>
  );
}
