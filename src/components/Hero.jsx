import { useState } from 'react';
import { DATA } from '../data';
import cutout from '../assets/cutout.webp';

const MARKS = [['exp', 'Experience'], ['work', 'Projects'], ['edu', 'Education'], ['sk', 'Skills'], ['ct', 'Contact']];
const WELCOME = ['Welcome', 'to', 'my', 'page'];

// Cinematic hero: welcome line + role pill on top, giant tweed-filled name behind a cut-out portrait.
export default function Hero() {
  const [pop, setPop] = useState(-1);
  const [first, ...rest] = DATA.name.split(' ');

  return (
    <section className="hero cin" id="top">
      <div className="cin-glow"><i /></div>
      <div className="cin-floor" />
      <div className="cin-band" />

      <div className="cin-head">
        <div className="cw">
          <span className="cw-orn" aria-hidden="true">✦</span>
          <h2 className="cw-title" aria-label="Welcome to my page">
            {WELCOME.map((w, i) => (
              <span key={w} className="cw-w" aria-hidden="true" style={{ '--i': i }}>{w}</span>
            ))}
          </h2>
          <span className="cw-orn" aria-hidden="true">✦</span>
        </div>
        <svg className="cw-swash" viewBox="0 0 320 22" aria-hidden="true"><path d="M3 15 C 70 3, 130 22, 195 9 S 290 5, 317 13" /></svg>
        <div className="cin-role" aria-label="MERN Stack Developer, UI/UX">
          <span className="rl-a">MERN STACK DEVELOPER</span>
          <span className="rl-b">UI/UX</span>
        </div>
      </div>

      {/* giant name: every letter reveals, reacts to the mouse and pops on click */}
      <h1 className="cin-name" aria-label={DATA.name}>
        {first.toUpperCase().split('').map((c, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={'cl' + (pop === i ? ' pop' : '')}
            style={{ '--i': i }}
            onClick={() => setPop(i)}
            onAnimationEnd={() => setPop(-1)}
          >
            <b className="ri"><i>{c}</i></b>
          </span>
        ))}
      </h1>
      <div className="cin-last" aria-hidden="true">{rest.join(' ').toUpperCase()}</div>

      <div className="cin-fig">
        <div className="cin-fig-in">
          <span className="cin-shadow" />
          <img src={cutout} alt="Amal Johnson in a brown suit holding a coffee cup" />
          <img className="bw" src={cutout} alt="" aria-hidden="true" />
        </div>
      </div>

      <ul className="cin-marks" aria-label="Jump to section">
        {MARKS.map(([id, label]) => (
          <li key={id}><a href={`#${id}`}><i /><span>{label}</span></a></li>
        ))}
      </ul>

      <div className="cin-tag r">• WAYANAD · KERALA •</div>

      <div className="cin-live"><i />Available for work</div>
      <div className="cin-cta">
        <a className="cbtn fill" data-mag href="#work">View projects <span>→</span></a>
        <a className="cbtn" data-mag href="/Amal-Johnson-CV.pdf" download>Download CV <span>↓</span></a>
      </div>
      <a className="cue" href="#stage"><i></i>Scroll down</a>
    </section>
  );
}
