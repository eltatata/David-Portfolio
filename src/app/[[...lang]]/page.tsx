import { AsciiStage } from '@/components/ascii/ascii-stage';
import { Navbar } from '@/components/navbar/navbar';
import { Hero } from '@/components/sections/hero';
import { Experience } from '@/components/sections/experience';
import { Projects } from '@/components/sections/projects';
import { Contact } from '@/components/sections/contact';
import { Footer } from '@/components/sections/footer';
import { structuredData } from '@/lib/structured-data';
import { languageOf } from '@/lib/translations/languages';

export default async function Portfolio({ params }: PageProps<'/[[...lang]]'>) {
  const jsonLd = structuredData(await languageOf(params));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll('<', '\\u003c'),
        }}
      />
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
