import { useEffect } from 'react';
import { initTerminal } from '../features/terminal';
import { initAskAI } from '../features/askai';
import { initSoundToggle } from '../features/soundtoggle';
import { initHeroFx } from '../features/herofx';
import { initHeroLoop } from '../features/heroloop';
import { initMarqueeFx } from '../features/marqueefx';
import { initKonami } from '../features/konami';

// Mounts the "surprise" features once: hidden terminal, Ask-Amal's-AI chat, sound button, hero flashlight,
// scroll-speed marquee and the Konami code. Each init returns its own cleanup.
export function useFeatures() {
  useEffect(() => {
    const api = import.meta.env.VITE_API_URL ?? '';
    const offs = [initHeroLoop(), initTerminal(), initAskAI({ api }), initSoundToggle(), initHeroFx(), initMarqueeFx(), initKonami()];
    return () => offs.forEach((f) => f && f());
  }, []);
}
