import { useEffect, useRef } from 'react';
import { initBulb } from '../features/bulb';

// Bulb button (top right): bulb on = light theme. Click it, or grab the little knob and pull the cord down.
// The new theme grows out of the bulb like a sunrise (see features/theme.js).
export default function ThemeToggle() {
  const ref = useRef(null);
  useEffect(() => initBulb(ref.current), []);
  return (
    <div className="bulbwrap" ref={ref}>
      <span className="cord" aria-hidden="true"><i /></span>
      <button className="bulb" type="button" aria-pressed="false" aria-label="Switch theme">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <g className="rays"><path d="M12 1.2v2M4 4.2l1.4 1.4M20 4.2l-1.4 1.4M1.2 11h2M20.8 11h2" /></g>
          <path className="glass" d="M12 3.6a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2v.4h5v-.4c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3.6z" />
          <path d="M9.6 19h4.8M10.4 21h3.2" />
        </svg>
      </button>
    </div>
  );
}
