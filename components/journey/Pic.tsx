/* eslint-disable @next/next/no-img-element */
import { ART } from "@/components/world/pieces";
import { SIZES, type Cutout } from "@/components/world/sizes";

/** One or more painted objects, side by side. `faint` shows a "none" answer. */
export function Pic({ n, count = 1, faint, scale = 1 }: { n: Cutout | Cutout[]; count?: number; faint?: boolean; scale?: number }) {
  const list = Array.isArray(n) ? n : Array.from({ length: count }, () => n);
  return (
    <span className="gp-pic" data-n={list.length} data-faint={faint || undefined} style={scale === 1 ? undefined : { transform: `scale(${scale})` }}>
      {list.map((k, i) => <img key={i} src={`${ART}${k}.webp`} alt="" width={SIZES[k][0]} height={SIZES[k][1]} style={{ flexGrow: SIZES[k][0] / SIZES[k][1] }} draggable={false} />)}
    </span>
  );
}

/** Hours of light in a day: a bulb, with the lit part of 24 hours around it. */
export function LightDial({ hours }: { hours: number }) {
  const r = 44, c = 2 * Math.PI * r;
  return (
    <span className="gp-dial">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx={50} cy={50} r={r} fill="none" stroke="#C6D5DD" strokeWidth={9} /><circle cx={50} cy={50} r={r} fill="none" stroke="#F2A93B" strokeWidth={9} strokeLinecap="round" strokeDasharray={`${(hours / 24) * c} ${c}`} transform="rotate(-90 50 50)" /></svg>
      <img src={`${ART}bulb.webp`} alt="" style={{ filter: hours < 3 ? "grayscale(1) brightness(.72)" : `brightness(${0.86 + hours / 90})` }} draggable={false} />
    </span>
  );
}

/** Distance as a stretch of road, with the vehicle further along for longer trips. */
export function RoadDial({ km, plane }: { km: number; plane?: boolean }) {
  const t = Math.min(1, km / 45), x = 14 + t * 72;
  return (
    <span className="gp-dial gp-dial-road">
      <svg viewBox="0 0 100 64" aria-hidden="true">
        {plane ? <path d={`M8 54Q${(8 + x) / 2} ${50 - t * 52} ${x} ${40 - t * 14}`} fill="none" stroke="#05A7B4" strokeWidth={4} strokeLinecap="round" strokeDasharray="1 8" />
          : <><path d="M6 50H94" stroke="#C6D5DD" strokeWidth={11} strokeLinecap="round" /><path d={`M6 50H${x}`} stroke="#3A4955" strokeWidth={11} strokeLinecap="round" /><path d={`M10 50H${Math.max(11, x - 3)}`} stroke="#fff" strokeOpacity={0.7} strokeWidth={1.8} strokeDasharray="6 5" /></>}
        <circle cx={8} cy={plane ? 54 : 50} r={5} fill="#F2A93B" />
        <image href={`${ART}${plane ? "plane" : "i-danfo"}.webp`} x={x - 16} y={plane ? 20 - t * 14 : 16} width={32} height={32} />
      </svg>
    </span>
  );
}
