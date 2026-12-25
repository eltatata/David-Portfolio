import { AsciiStage } from '@/components/ascii/ascii-stage';
import { Navbar } from '@/components/navbar/navbar';
import { Hero } from '@/components/sections/hero';
import { Experience } from '@/components/sections/experience';
import { Projects } from '@/components/sections/projects';
import { Contact } from '@/components/sections/contact';
import { Footer } from '@/components/sections/footer';

export default function Portfolio() {
  return (
    <>
      <AsciiStage />
      <Navbar />

      <main id="main" className="relative">
        <Hero />
        <Experience />
        <Projects />
        <Contact>
          <Footer year={new Date().getFullYear()} />
        </Contact>
      </main>
    </>
  );
}
