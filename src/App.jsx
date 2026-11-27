import { useEffect, useState } from 'react';
import Hero from './components/Hero';
import Stage from './components/Stage';
import Dock from './components/Dock';
import Loader from './components/Loader';
import ThemeToggle from './components/ThemeToggle';
import { Marquee, Experience, Projects, Education, Skills, Contact, Footer } from './components/Sections';
import { useSiteEffects } from './hooks/useSiteEffects';
import { useFeatures } from './hooks/useFeatures';
import { Sound } from './features/sound';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  useSiteEffects();
  useFeatures();

  // the hero entrance animations start when <html> gets the "ready" class
  useEffect(() => { document.documentElement.classList.toggle('ready', loaded); }, [loaded]);

  return (
    <>
      <Loader loaded={loaded} onDone={() => { Sound.whoosh(); setLoaded(true); }} />
      <ThemeToggle />
      <Hero />
      <Stage ready={loaded} />
      <Marquee />
      <Experience />
      <Projects />
      <Education />
      <Skills />
      <Contact />
      <Footer />
      <Dock />
      <div className="ring" id="ring"></div>
      <div className="spb"></div>
    </>
  );
}
