import { useEffect, useRef } from 'react';

// Mounts the three.js scene. It is built only after the loader has left, while the browser is idle,
// so the loader animation and the first scroll never stutter. `active` drives the camera, `onPick` reports clicks.
export default function DeskCanvas({ stageRef, active, onPick, onFail, enabled }) {
  const canvasRef = useRef(null);
  const deskRef = useRef(null);
  const pickRef = useRef(onPick);
  const activeRef = useRef(active);
  pickRef.current = onPick;
  activeRef.current = active;

  useEffect(() => {
    if (!enabled) return undefined;
    let desk, cancelled = false;
    const build = () => {
      if (cancelled) return;
      // three.js is a separate chunk: it is downloaded and parsed only now, not while the loader is running
      import('../desk').then(({ createDesk }) => {
        if (cancelled) return;
        try {
          desk = createDesk({ canvas: canvasRef.current, stage: stageRef.current, onPick: (s) => pickRef.current(s) });
        } catch (e) { onFail(); return; }
        deskRef.current = desk;
        desk.setActive(activeRef.current);
      }).catch(() => onFail());
    };
    const useIdle = typeof requestIdleCallback === 'function';
    const h = useIdle ? requestIdleCallback(build, { timeout: 1500 }) : setTimeout(build, 300);
    return () => {
      cancelled = true;
      if (useIdle) cancelIdleCallback(h); else clearTimeout(h);
      if (desk) { desk.dispose(); deskRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  useEffect(() => { if (deskRef.current) deskRef.current.setActive(active); }, [active]);

  return <canvas id="c" ref={canvasRef} aria-label="Interactive 3D scene. Click objects or use the menu." />;
}
