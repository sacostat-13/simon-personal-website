import { useLayoutEffect, useRef } from 'react';

/* A page that curls over instead of flipping like a stiff card.
   The leaf is cut into N vertical strips nested inside each other. Each strip
   rotates a little more than its parent, so the paper bends while it turns.
   Each strip shows its own slice of the page (front and back) and gets darker
   as it turns away from the light. A soft shadow falls on the page underneath. */
const N = 16;
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export default function Leaf({ dir, mobile, front, back, frontClass, backClass, onDone }) {
  const strips = useRef([]);
  const shades = useRef([]);
  const cast = useRef(null);
  const fwd = dir !== 'back';
  const s = fwd ? -1 : 1;

  useLayoutEffect(() => {
    const dur = mobile ? 780 : 1050, curl = mobile ? 70 : 95;
    let raf, start;
    const frame = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / dur), e = ease(t), bend = Math.sin(Math.PI * e);
      const base = s * 180 * e - s * curl * bend * 0.35;
      const step = (s * curl * bend * 1.35) / (N - 1);
      let acc = 0;
      const lights = [];
      strips.current.forEach((el, i) => {
        const a = i === 0 ? base : step;
        acc += a;
        el.style.transform = `rotateY(${a}deg)`;
        lights.push(Math.abs(Math.sin((acc * Math.PI) / 180)));
      });
      lights.push(lights[lights.length - 1]);
      shades.current.forEach(([f, b], i) => {
        const l0 = lights[i], l1 = lights[i + 1];
        f.style.background = `linear-gradient(90deg,rgba(29,24,56,${(l0 * .3).toFixed(3)}),rgba(29,24,56,${(l1 * .3).toFixed(3)}))`;
        b.style.background = `linear-gradient(270deg,rgba(29,24,56,${(.04 + l0 * .22).toFixed(3)}),rgba(29,24,56,${(.04 + l1 * .22).toFixed(3)}))`;
      });
      if (cast.current) cast.current.style.opacity = (bend * 0.55).toFixed(3);
      if (t < 1) raf = requestAnimationFrame(frame); else onDone();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // which slice of each page a strip shows
  const frontSlice = i => (fwd ? i : N - 1 - i);
  const backSlice = i => (fwd ? N - 1 - i : i);

  const build = i => {
    if (i >= N) return null;
    return (
      <div
        className="strip"
        ref={el => { strips.current[i] = el; }}
        style={i === 0 ? { [fwd ? 'left' : 'right']: 0, width: `${100 / N}%`, transformOrigin: fwd ? 'left center' : 'right center' }
          : { [fwd ? 'left' : 'right']: '100%', width: '100%', transformOrigin: fwd ? 'left center' : 'right center' }}
      >
        <div className="face front">
          <div className={`slice pg ${frontClass}`} style={{ width: `${N * 100}%`, left: `${-frontSlice(i) * 100}%` }}>{front}</div>
          <i ref={el => { (shades.current[i] ??= [])[0] = el; }} />
        </div>
        <div className="face back">
          <div className={`slice pg ${backClass}`} style={{ width: `${N * 100}%`, left: `${-backSlice(i) * 100}%` }}>{back}</div>
          <i ref={el => { (shades.current[i] ??= [])[1] = el; }} />
        </div>
        {build(i + 1)}
      </div>
    );
  };

  return (
    <>
      <div className={`castshade ${fwd ? 'onR' : 'onL'}${mobile ? ' mob' : ''}`} ref={cast} />
      <div className="leaf" style={mobile ? { left: 0, width: '100%' } : { left: fwd ? '50%' : 0 }} aria-hidden="true" inert>
        {build(0)}
      </div>
    </>
  );
}
