"use client";

/**
 * Hand-drawn SVG objects. Every object stands on y = 0 and is centred on x = 0,
 * so the same drawing works in an answer tile and in the big scene.
 * An adult is about 170 units tall.
 */
import type { ReactNode } from "react";

export const C = {
  navy: "#093350", ink: "#062436", deep: "#04436A", teal: "#05A7B4", amber: "#F2A93B",
  lime: "#BCEC30", paper: "#F5F8FA", danfo: "#F9BE1E", clay: "#B9552F", roof: "#A5432B",
  roofDark: "#7F3020", wall: "#F6E3BF", wallShade: "#E3C795", leaf: "#2F8F55", leafDark: "#1C6B47",
  leafLight: "#6DB955", wood: "#8A5A36", woodDark: "#5F3B24", coral: "#E9573D", steel: "#A9BBC4",
  steelDark: "#6C818C", tyre: "#17252F", glass: "#BFE6EC",
};
const SKIN = ["#6B3F2A", "#855032", "#4F2D1F", "#74452D"];

export function At({ x = 0, y = 0, s = 1, flip, children }: { x?: number; y?: number; s?: number; flip?: boolean; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{children}</g>;
}

function Wheel({ x, r = 26, spin }: { x: number; r?: number; spin?: boolean }) {
  return (
    <g transform={`translate(${x} ${-r})`}>
      <circle r={r} fill={C.tyre} />
      <g className={spin ? "gp-spin" : undefined}>
        <circle r={r * 0.56} fill="#D5DEE3" />
        <path d={`M0 ${-r * 0.5}V${r * 0.5}M${-r * 0.5} 0H${r * 0.5}`} stroke={C.steelDark} strokeWidth={r * 0.13} />
        <circle r={r * 0.16} fill={C.tyre} />
      </g>
    </g>
  );
}

export function Shadow({ w, o = 0.18 }: { w: number; o?: number }) {
  return <ellipse cx={0} cy={2} rx={w / 2} ry={w * 0.035 + 3} fill={C.ink} opacity={o} />;
}

/* ───────────── Vehicles (all face right) ───────────── */

export function Danfo({ spin }: { spin?: boolean }) {
  return (
    <g>
      <Shadow w={350} />
      {/* roof load */}
      <path d="M-118 -186h70v-20q0-8-8-8h-54q-8 0-8 8z" fill={C.clay} />
      <path d="M-40 -186h46l-4-30q-20-8-38 0z" fill="#3D7F8C" />
      <path d="M-130 -184H60" stroke={C.woodDark} strokeWidth={6} strokeLinecap="round" />
      <g className={spin ? "gp-rumble" : undefined}>
        <path d="M-166 -34V-146Q-166 -182 -132 -182H84Q112 -182 124 -156L148 -102Q168 -94 168 -72V-34Q168 -26 160 -26H-158Q-166 -26 -166 -34Z" fill={C.danfo} />
        <path d="M-166 -98H150L160 -86H-166ZM-166 -76H168V-64H-166Z" fill={C.ink} />
        <path d="M-166 -46H168V-34Q168 -26 160 -26H-158Q-166 -26 -166 -34Z" fill="#DB9A10" />
        <path d="M-150 -164h52v52h-52zM-90 -164h52v52h-52z" fill={C.glass} />
        {/* passengers */}
        <circle cx={-124} cy={-130} r={12} fill={SKIN[0]} /><path d="M-142 -112q18-14 36 0z" fill={C.coral} />
        <circle cx={-64} cy={-132} r={12} fill={SKIN[1]} /><path d="M-82 -112q18-14 36 0z" fill={C.teal} />
        <path d="M-78 -138q14-18 28 0z" fill={C.amber} />
        {/* open door and conductor */}
        <path d="M-28 -166h56v132h-56z" fill="#4B3A12" />
        <g>
          <path d="M-12 -34l4-52h22l4 52h-9l-4-34-5 34z" fill={C.navy} />
          <path d="M-12 -84q14-34 32-2v14h-32z" fill={C.paper} />
          <path d="M16 -92L44 -118" stroke={SKIN[2]} strokeWidth={9} strokeLinecap="round" />
          <circle cx={3} cy={-118} r={13} fill={SKIN[2]} />
          <path d="M-11 -120q14-22 28 0z" fill={C.coral} />
        </g>
        <path d="M38 -164h44q14 0 20 12l18 40H38z" fill={C.glass} />
        <circle cx={78} cy={-130} r={12} fill={SKIN[3]} /><path d="M60 -112q18-14 36 0z" fill={C.lime} />
        <circle cx={157} cy={-58} r={8} fill="#FFF3C4" />
        <path d="M-166 -60h8v14h-8z" fill={C.coral} />
      </g>
      <Wheel x={-104} spin={spin} /><Wheel x={106} spin={spin} />
    </g>
  );
}

export function Keke({ spin }: { spin?: boolean }) {
  return (
    <g>
      <Shadow w={220} />
      <g className={spin ? "gp-rumble" : undefined}>
        <path d="M-100 -30V-128Q-98 -168 -60 -170H18Q48 -168 62 -134L84 -84Q98 -74 96 -48L92 -30Z" fill={C.danfo} />
        <path d="M-100 -132Q-98 -170 -60 -172H18Q48 -170 62 -136Z" fill={C.leafDark} />
        <path d="M-84 -128H-22V-70H-84Z" fill="#3B2E12" />
        <circle cx={-54} cy={-108} r={13} fill={SKIN[1]} /><path d="M-76 -70q0-26 22-26t22 26z" fill={C.coral} />
        <path d="M-70 -112q16-24 32 0z" fill={C.teal} />
        <path d="M-12 -128H44L62 -84H-12Z" fill={C.glass} />
        <circle cx={14} cy={-106} r={13} fill={SKIN[0]} /><path d="M-10 -72q2-26 24-26t24 26z" fill={C.paper} />
        <path d="M-100 -70H88L95 -56H-100Z" fill={C.leafDark} />
        <circle cx={88} cy={-68} r={8} fill="#FFF3C4" />
      </g>
      <Wheel x={-62} r={21} spin={spin} /><Wheel x={76} r={21} spin={spin} />
    </g>
  );
}

export function Okada({ spin }: { spin?: boolean }) {
  return (
    <g>
      <Shadow w={190} />
      <g className={spin ? "gp-rumble" : undefined}>
        <path d="M-60 -28L-20 -62H30L62 -28" fill="none" stroke={C.steelDark} strokeWidth={9} strokeLinejoin="round" />
        <path d="M-78 -66q30-14 62-6l10 12h-62z" fill={C.ink} />
        <path d="M-14 -72q26-18 50-4l8 18h-52z" fill={C.coral} />
        <path d="M44 -92L66 -28M38 -96h20" stroke={C.steelDark} strokeWidth={8} strokeLinecap="round" />
        <path d="M-24 -30h40v-20h-34z" fill={C.steel} />
        <path d="M-90 -34h50" stroke={C.steel} strokeWidth={9} strokeLinecap="round" />
        {/* rider */}
        <path d="M-34 -72L8 -66 14 -30" fill="none" stroke={C.navy} strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" />
        <path d="M-46 -68q-6-64 24-70 26 0 24 36l-6 34z" fill={C.teal} />
        <path d="M-12 -122L14 -98 44 -98" fill="none" stroke={SKIN[0]} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={-10} cy={-156} r={16} fill={SKIN[0]} />
        <path d="M-29 -154q0-24 20-24 18 0 20 18l-14 2-4 6z" fill={C.amber} />
        <circle cx={56} cy={-86} r={8} fill="#FFF3C4" />
      </g>
      <Wheel x={-60} r={28} spin={spin} /><Wheel x={66} r={28} spin={spin} />
    </g>
  );
}

export function Car({ spin, body = C.coral, pin }: { spin?: boolean; body?: string; pin?: boolean }) {
  return (
    <g>
      <Shadow w={310} />
      <g className={spin ? "gp-rumble" : undefined}>
        <path d="M-150 -30V-62Q-150 -78 -132 -80L-92 -86L-58 -122Q-50 -130 -38 -130H34Q46 -130 56 -122L92 -86L134 -76Q150 -72 150 -56V-30Z" fill={body} />
        <path d="M-150 -44H150V-30H-150Z" fill={C.ink} opacity={0.22} />
        <path d="M-76 -86L-48 -115Q-44 -119 -38 -119H-8V-86Z" fill={C.glass} />
        <path d="M2 -119H32Q40 -119 46 -114L76 -86H2Z" fill={C.glass} />
        <circle cx={26} cy={-98} r={11} fill={SKIN[1]} /><path d="M10 -86q16-9 32 0z" fill={C.amber} />
        <path d="M-24 -68h18M14 -68h18" stroke={C.ink} strokeOpacity={0.4} strokeWidth={5} strokeLinecap="round" />
        <path d="M136 -70h12v12h-14z" fill="#FFF3C4" /><path d="M-150 -70h10v14h-10z" fill="#FFD9CF" />
      </g>
      <Wheel x={-88} spin={spin} /><Wheel x={92} spin={spin} />
      {pin && (
        <g className="gp-bob">
          <path d="M0 -146Q-30 -182 -30 -202A30 30 0 0 1 30 -202Q30 -182 0 -146Z" fill={C.teal} />
          <circle cy={-202} r={12} fill={C.paper} />
        </g>
      )}
    </g>
  );
}

export function Bus() {
  return (
    <g>
      <Shadow w={360} />
      <path d="M-175 -30V-158Q-175 -176 -157 -176H150Q170 -176 174 -154L180 -96V-30Z" fill={C.paper} />
      <path d="M-175 -84H180V-60H-175Z" fill={C.teal} />
      {[-160, -100, -40, 20].map((x) => <path key={x} d={`M${x} -160h52v52h-52z`} fill={C.deep} />)}
      <path d="M84 -160h62q10 0 12 10l8 42H84z" fill={C.glass} />
      <Wheel x={-110} /><Wheel x={116} />
    </g>
  );
}

export function Plane() {
  return (
    <g>
      <path d="M-104 -34L-132 -76H-108L-70 -44Z" fill={C.teal} />
      <path d="M-116 -30Q-112 -48 -70 -48H70Q112 -46 122 -28Q112 -14 70 -14H-60Q-106 -14 -116 -30Z" fill={C.paper} />
      <path d="M-116 -30Q-112 -20 -60 -14H70Q112 -14 122 -28Z" fill="#CFDCE3" />
      <path d="M-14 -26L-58 14H-30L36 -26Z" fill={C.deep} />
      <path d="M88 -42q14 3 20 9H84z" fill={C.deep} />
      {[-50, -30, -10, 10, 30, 50].map((x) => <circle key={x} cx={x} cy={-37} r={3.6} fill={C.deep} />)}
    </g>
  );
}

/* ───────────── People ───────────── */

export type Look = { skin: number; top: string; accent: string; head: "gele" | "fila" | "short" | "puffs" | "braids"; dress?: boolean };
export const FAMILY: { look: Look; s: number }[] = [
  { s: 1, look: { skin: 0, top: C.teal, accent: C.amber, head: "gele", dress: true } },
  { s: 1.08, look: { skin: 2, top: C.paper, accent: C.navy, head: "fila" } },
  { s: 0.66, look: { skin: 1, top: C.amber, accent: C.coral, head: "puffs", dress: true } },
  { s: 0.8, look: { skin: 0, top: C.coral, accent: C.navy, head: "short" } },
  { s: 0.95, look: { skin: 3, top: "#7A4B9C", accent: C.lime, head: "gele", dress: true } },
  { s: 0.55, look: { skin: 2, top: C.lime, accent: C.deep, head: "short" } },
  { s: 1.02, look: { skin: 1, top: C.deep, accent: C.amber, head: "braids", dress: true } },
];

export function Person({ look, walking, load, wave }: { look: Look; walking?: boolean; load?: boolean; wave?: boolean }) {
  const skin = SKIN[look.skin];
  return (
    <g>
      <Shadow w={70} />
      <g className={walking ? "gp-step" : undefined}>
        {look.dress ? (
          <>
            <path d="M-12 -8v-30M12 -8v-30" stroke={skin} strokeWidth={9} />
            <path d="M-18 -4h13M6 -4h13" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <path d="M-24 -112Q0 -124 24 -112L20 -78 34 -18Q0 -8 -34 -18L-20 -78Z" fill={look.top} />
            <path d="M-28 -44Q0 -34 28 -44L31 -30Q0 -20 -31 -30Z" fill={look.accent} />
            <path d="M-20 -80Q0 -73 20 -80L21 -71Q0 -64 -21 -71Z" fill={look.accent} />
          </>
        ) : (
          <>
            <path d={walking ? "M-4 -60L-22 -6M6 -60L20 -6" : "M-11 -60V-6M11 -60V-6"} stroke={look.accent} strokeWidth={17} />
            <path d={walking ? "M-28 -3h15M16 -3h15" : "M-19 -3h15M5 -3h15"} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <path d="M-26 -108Q0 -124 26 -108L30 -46Q0 -38 -30 -46Z" fill={look.top} />
            <path d="M-6 -115h12v30h-12z" fill={look.accent} opacity={0.85} />
          </>
        )}
        <path d={load ? "M-22 -104L-40 -132 -26 -164" : "M-23 -104L-34 -74 -30 -54"} fill="none" stroke={skin} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <g className={wave ? "gp-wave" : undefined}>
          <path d={wave ? "M23 -104L44 -122 48 -152" : "M23 -104L34 -74 30 -54"} fill="none" stroke={skin} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <path d="M-6 -126h12v14h-12z" fill={skin} />
        <circle cy={-140} r={19} fill={skin} />
        {look.head === "gele" && <path d="M-22 -146Q-34 -184 -4 -178Q22 -190 28 -162Q28 -148 20 -146Q0 -158 -22 -146Z" fill={look.accent} />}
        {look.head === "fila" && <path d="M-19 -147L-17 -170Q4 -180 20 -164L19 -147Q0 -154 -19 -147Z" fill={look.accent} />}
        {look.head === "short" && <path d="M-19 -142Q-20 -162 0 -162T19 -142Q10 -152 0 -152T-19 -142Z" fill={C.ink} />}
        {look.head === "puffs" && <><circle cx={-16} cy={-157} r={11} fill={C.ink} /><circle cx={16} cy={-157} r={11} fill={C.ink} /><path d="M-19 -142Q-18 -160 0 -160T19 -142Q0 -154 -19 -142Z" fill={C.ink} /></>}
        {look.head === "braids" && <path d="M-20 -108Q-28 -162 0 -162T20 -108L13 -112Q18 -146 0 -150T-13 -112Z" fill={C.ink} />}
        <circle cx={-6} cy={-139} r={2} fill={C.ink} /><circle cx={7} cy={-139} r={2} fill={C.ink} />
        <path d="M-5 -131q6 5 11 0" fill="none" stroke={C.ink} strokeWidth={2} strokeLinecap="round" />
        {load && <At y={-172} s={0.62}><Basket /></At>}
      </g>
    </g>
  );
}

/* ───────────── Buildings and nature ───────────── */

export function House({ lit, solar = 0, night }: { lit?: boolean; solar?: number; night?: boolean }) {
  const win = lit ? "#FFD873" : night ? "#0D2C40" : C.glass;
  const wall = night ? "#A98F72" : C.wall;
  const shade = night ? "#8A735A" : C.wallShade;
  return (
    <g>
      <path d="M-250 0H250V-150H-250Z" fill={wall} />
      <path d="M-250 0H250V-26H-250Z" fill={shade} />
      <path d="M-250 -150H250V-134H-250Z" fill={C.ink} opacity={0.14} />
      {/* roof with corrugation */}
      <path d="M-284 -146L-206 -246H206L284 -146Z" fill={night ? "#6B2F22" : C.roof} />
      {Array.from({ length: 13 }, (_, i) => {
        const t = (i + 0.5) / 13;
        return <path key={i} d={`M${-206 + 412 * t} -246L${-284 + 568 * t} -146`} stroke={C.roofDark} strokeOpacity={0.55} strokeWidth={4} />;
      })}
      <path d="M-284 -146H284" stroke={C.roofDark} strokeWidth={9} strokeLinecap="round" />
      {/* porch and door */}
      <path d="M-46 0V-116H46V0Z" fill={night ? "#3A2417" : C.woodDark} />
      <path d="M-38 0V-108H-2V0ZM2 0V-108H38V0Z" fill={night ? "#4B3020" : C.wood} />
      <circle cx={-9} cy={-52} r={4} fill={C.amber} /><circle cx={9} cy={-52} r={4} fill={C.amber} />
      <path d="M-66 0H66V-9H-66Z" fill={shade} />
      {/* windows with burglary proof */}
      {[-158, 158].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {lit && <ellipse cy={-80} rx={90} ry={66} fill="#FFD873" opacity={0.22} />}
          <path d="M-46 -112H46V-46H-46Z" fill={win} style={{ transition: "fill .5s" }} />
          <path d="M-46 -112H46V-46H-46ZM-23 -112V-46M0 -112V-46M23 -112V-46M-46 -79H46" fill="none" stroke={C.woodDark} strokeWidth={5} />
        </g>
      ))}
      {/* solar panels */}
      {Array.from({ length: solar }, (_, i) => (
        <g key={i} transform={`translate(${-150 + i * 100} -168)`} className="gp-pop">
          <path d="M-42 8L-30 -62H50L42 8Z" fill="#0E3F73" stroke="#D5E4EC" strokeWidth={4} />
          <path d="M-36 -27H46M-4 8L10 -62" stroke="#7FB4D6" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
}

export function WaterTank() {
  return (
    <g>
      <Shadow w={110} />
      <path d="M-40 0L-30 -190M40 0L30 -190M-38 -60L34 -120M38 -60L-34 -120M-40 -60H40M-35 -120H35" stroke={C.steelDark} strokeWidth={7} />
      <path d="M-52 -190H52V-198H-52Z" fill={C.steelDark} />
      <path d="M-44 -198V-280Q-44 -298 -20 -302V-310H20V-302Q44 -298 44 -280V-198Z" fill="#23303A" />
      <path d="M-44 -222H44M-44 -246H44M-44 -270H44" stroke="#4A5B66" strokeWidth={5} />
      <path d="M56 0V-206H44" fill="none" stroke={C.teal} strokeWidth={6} />
    </g>
  );
}

export function Bucket() {
  return (
    <g>
      <path d="M36 0V-118Q36 -128 24 -128H-2V-112" fill="none" stroke={C.steelDark} strokeWidth={11} strokeLinejoin="round" />
      <path d="M8 -138h22" stroke={C.coral} strokeWidth={9} strokeLinecap="round" />
      <path d="M-2 -106V-52" stroke={C.teal} strokeWidth={7} strokeLinecap="round" />
      <path d="M-34 -52H30L22 0H-26Z" fill={C.deep} /><ellipse cx={-2} cy={-52} rx={32} ry={7} fill={C.teal} />
    </g>
  );
}

export function Palm({ h = 260 }: { h?: number }) {
  return (
    <g>
      <path d={`M-9 0Q6 ${-h / 2} -3 ${-h}H9Q16 ${-h / 2} 11 0Z`} fill={C.wood} />
      <g transform={`translate(3 ${-h})`}><g className="gp-sway">
        {[-165, -130, -90, -50, -15, 15, 195].map((a, i) => (
          <path key={a} transform={`rotate(${a})`} d="M0 0Q50 -30 112 8Q56 -6 0 8Z" fill={i % 2 ? C.leaf : C.leafDark} />
        ))}
        <circle cx={-7} cy={8} r={8} fill={C.woodDark} /><circle cx={8} cy={10} r={8} fill={C.clay} />
      </g></g>
    </g>
  );
}

export function Mango({ fruit = true }: { fruit?: boolean }) {
  return (
    <g>
      <Shadow w={170} />
      <path d="M-13 0Q-6 -60 -10 -110H12Q8 -60 16 0Z" fill={C.woodDark} />
      <g className="gp-sway">
        <path d="M-108 -128Q-120 -176 -76 -192Q-62 -246 -4 -242Q54 -254 72 -204Q120 -192 110 -138Q96 -96 48 -106Q0 -88 -44 -104Q-94 -92 -108 -128Z" fill={C.leafDark} />
        <path d="M-84 -148Q-86 -184 -50 -194Q-34 -232 6 -226Q46 -232 56 -196Q86 -186 78 -154Q30 -176 -10 -158Q-50 -170 -84 -148Z" fill={C.leaf} />
        {fruit && [[-62, -122], [-18, -116], [40, -124], [82, -144]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={8} fill={C.amber} />)}
      </g>
    </g>
  );
}

export function Pole() {
  return (
    <g>
      <path d="M-7 0L-5 -400H5L7 0Z" fill={C.woodDark} />
      <path d="M-56 -372H56M-42 -340H42" stroke={C.woodDark} strokeWidth={10} strokeLinecap="round" />
      {[-48, -20, 20, 48].map((x) => <path key={x} d={`M${x} -376v-12`} stroke={C.paper} strokeWidth={7} strokeLinecap="round" />)}
      <path d="M12 -300h40v52h-40z" fill={C.steelDark} /><path d="M22 -300v-12M42 -300v-12" stroke={C.paper} strokeWidth={5} />
    </g>
  );
}

/* ───────────── Power ───────────── */

export function Smoke({ n = 3, dark = 0.5, s = 1 }: { n?: number; dark?: number; s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} className="gp-smoke" style={{ animationDelay: `${(-i * 4.2) / n}s` }}>
          <path d="M-20 0Q-34 -4 -30 -18Q-28 -34 -10 -30Q0 -46 16 -34Q34 -34 30 -16Q34 0 18 2Q0 10 -20 0Z" fill="#55616A" opacity={dark} />
        </g>
      ))}
    </g>
  );
}

export function GenSmall() {
  return (
    <g>
      <Shadow w={120} />
      <path d="M-50 -8V-66Q-50 -82 -34 -82H34Q50 -82 50 -66V-8Z" fill={C.deep} />
      <path d="M-28 -82V-98H28V-82" fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-42 -70H0V-44H-42Z" fill={C.amber} />
      <circle cx={-10} cy={-26} r={9} fill={C.ink} /><circle cx={-32} cy={-26} r={9} fill={C.ink} />
      <circle cx={25} cy={-44} r={18} fill={C.steel} /><circle cx={25} cy={-44} r={7} fill={C.ink} />
      <path d="M50 -56h16v14H50z" fill={C.steelDark} /><path d="M-40 0v-8M40 0v-8" stroke={C.ink} strokeWidth={14} />
    </g>
  );
}

export function GenMid() {
  return (
    <g>
      <Shadow w={190} />
      <path d="M-66 -96H58V-126Q58 -134 50 -134H-58Q-66 -134 -66 -126Z" fill={C.coral} /><path d="M-10 -134h22v-10h-22z" fill={C.ink} />
      <path d="M-62 -92H-6V-24H-62Z" fill={C.ink} />
      <circle cx={-44} cy={-68} r={8} fill={C.lime} /><path d="M-30 -76h18M-30 -62h18" stroke={C.paper} strokeWidth={5} />
      <circle cx={-46} cy={-40} r={7} fill={C.steel} /><circle cx={-24} cy={-40} r={7} fill={C.steel} />
      <path d="M0 -90H62V-28H0Z" fill={C.steelDark} />{[10, 22, 34, 46].map((x) => <path key={x} d={`M${x} -82v44`} stroke={C.steel} strokeWidth={5} />)}
      <path d="M-80 -20V-140Q-80 -150 -70 -150H66Q76 -150 76 -140V-20Z" fill="none" stroke={C.ink} strokeWidth={9} />
      <path d="M76 -74h18v18H76z" fill={C.steelDark} />
      <Wheel x={56} r={18} /><path d="M-62 0V-20" stroke={C.ink} strokeWidth={14} />
    </g>
  );
}

export function GenLarge() {
  return (
    <g>
      <Shadow w={290} />
      <path d="M-134 0H134V-16H-134Z" fill={C.ink} />
      <path d="M-128 -16V-136Q-128 -146 -118 -146H118Q128 -146 128 -136V-16Z" fill={C.teal} />
      <path d="M-128 -40H128V-16H-128Z" fill="#04838E" />
      <path d="M-112 -126H-52V-54H-112Z" fill={C.ink} />{[-114, -100, -86, -72].map((y) => <path key={y} d={`M-104 ${y}h44`} stroke={C.steelDark} strokeWidth={5} />)}
      <path d="M-34 -128H30V-50H-34ZM42 -128H112V-50H42Z" fill="none" stroke="#04838E" strokeWidth={6} />
      <path d="M52 -118h28v18H52z" fill={C.lime} /><circle cx={96} cy={-109} r={7} fill={C.coral} />
      <path d="M84 -146V-178H104" fill="none" stroke={C.steelDark} strokeWidth={15} strokeLinejoin="round" />
    </g>
  );
}

export function Candle() {
  return (
    <g>
      <path d="M-46 0H46L36 -14H-36Z" fill={C.steelDark} />
      <path d="M-28 -14V-24H28V-14ZM-20 -24L-24 -74Q0 -84 24 -74L20 -24Z" fill={C.glass} />
      <path d="M-28 -74h56l-10 -20h-36z" fill={C.deep} /><path d="M-20 -94Q0 -138 20 -94" fill="none" stroke={C.deep} strokeWidth={6} />
      <g transform="translate(0 -28)"><g className="gp-flame"><path d="M0 0Q-16 -14 0 -40Q16 -14 0 0Z" fill={C.amber} /><path d="M0 0Q-7 -8 0 -22Q7 -8 0 0Z" fill="#FFF3C4" /></g></g>
    </g>
  );
}

export function JerryCan({ color = C.amber }: { color?: string }) {
  return (
    <g>
      <Shadow w={74} />
      <path d="M-32 -6V-72Q-32 -78 -26 -80L-8 -92H26Q32 -92 32 -86V-6Q32 0 26 0H-26Q-32 0 -32 -6Z" fill={color} />
      <path d="M4 -80h18v14H4z" fill={C.ink} opacity={0.35} /><path d="M-30 -88l12 -8 7 9 -13 8z" fill={C.coral} />
      <path d="M-18 -54L18 -14M18 -54L-18 -14" stroke={C.ink} strokeOpacity={0.22} strokeWidth={7} />
    </g>
  );
}
export function Drum() {
  return (
    <g>
      <Shadow w={100} />
      <path d="M-42 -4V-122H42V-4Q0 8 -42 -4Z" fill={C.deep} /><ellipse cy={-122} rx={42} ry={10} fill={C.teal} />
      <path d="M-42 -84Q0 -74 42 -84M-42 -44Q0 -34 42 -44" fill="none" stroke={C.teal} strokeWidth={6} /><circle cx={16} cy={-123} r={5} fill={C.ink} />
    </g>
  );
}
export function Bottle() {
  return <g><Shadow w={44} /><path d="M-18 -4V-52Q-18 -62 -8 -66V-80H8V-66Q18 -62 18 -52V-4Q0 4 -18 -4Z" fill={C.amber} opacity={0.9} /><path d="M-9 -90H9V-78H-9Z" fill={C.coral} /></g>;
}

/** Hours of light in a day, as a lit slice of a 24-hour face with a bulb in it. */
export function LightDial({ hours }: { hours: number }) {
  const a = (hours / 24) * 2 * Math.PI, r = 58;
  const x = r * Math.sin(a), y = -r * Math.cos(a);
  return (
    <g transform="translate(0 -66)">
      <circle r={r} fill="none" stroke={C.navy} strokeWidth={13} />
      <path d={`M0 ${-r}A${r} ${r} 0 ${hours > 12 ? 1 : 0} 1 ${x} ${y}`} fill="none" stroke={C.amber} strokeWidth={13} strokeLinecap="round" />
      <circle r={38} fill="#FFD873" opacity={0.15 + hours / 26} />
      <path d="M-10 14Q-24 2 -20 -12Q-14 -28 0 -28T20 -12Q24 2 10 14Z" fill={hours > 3 ? "#FFE9A8" : "#D9E1E5"} stroke={C.navy} strokeWidth={4} />
      <path d="M-9 20H9M-6 27H6" stroke={C.navy} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
}

/* ───────────── Cooking ───────────── */

export function Flame({ s = 1, blue }: { s?: number; blue?: boolean }) {
  const [a, b] = blue ? ["#2E9BE0", "#BFE9FF"] : [C.coral, C.amber];
  return (
    <g transform={`scale(${s})`}>
      {[-24, 0, 24].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}><g className="gp-flame" style={{ animationDelay: `${-i * 0.37}s` }}>
          <path d="M0 0Q-18 -10 -4 -44Q18 -18 0 0Z" fill={a} /><path d="M0 0Q-9 -6 -1 -24Q9 -8 0 0Z" fill={b} />
        </g></g>
      ))}
    </g>
  );
}
export function Pot({ food = C.coral }: { food?: string }) {
  return (
    <g>
      <path d="M-62 -62H62L54 -12Q50 0 36 0H-36Q-50 0 -54 -12Z" fill={C.ink} /><path d="M-62 -62H62L60 -48H-60Z" fill="#35505F" />
      <ellipse cy={-62} rx={62} ry={12} fill="#35505F" /><ellipse cy={-62} rx={52} ry={8} fill={food} />
      <path d="M-62 -48H-78M62 -48H78" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
}
export function GasCylinder({ color = C.teal }: { color?: string }) {
  return (
    <g>
      <Shadow w={86} />
      <path d="M-28 0H28V-10H-28Z" fill={C.ink} />
      <path d="M-38 -24Q-38 -8 -22 -8H22Q38 -8 38 -24V-84Q38 -106 0 -106T-38 -84Z" fill={color} /><path d="M-38 -62H38V-44H-38Z" fill={C.paper} opacity={0.75} />
      <path d="M-24 -100V-128H24V-100" fill="none" stroke={C.ink} strokeWidth={8} /><path d="M-6 -104h12v-14h-12z" fill={C.amber} />
      <path d="M-28 -84Q-26 -94 -14 -97" stroke="#fff" strokeOpacity={0.6} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
}
export function GasBurner() {
  return <g><At x={-72} s={0.95}><GasCylinder /></At><path d="M-66 -108Q-20 -120 0 -40" fill="none" stroke={C.coral} strokeWidth={6} /><path d="M-24 0V-34H100V0Z" fill={C.steelDark} /><circle cx={-2} cy={-16} r={8} fill={C.ink} /><path d="M10 -34V-46H72V-34" fill="none" stroke={C.ink} strokeWidth={7} /><At x={40} y={-34} s={0.5}><Flame blue /></At></g>;
}
export function KeroStove() {
  return <g><Shadow w={110} /><path d="M-44 0V-30H44V0Z" fill={C.leaf} /><path d="M-32 -30V-74H32V-30Z" fill={C.leafDark} />{[-20, -7, 6, 19].map((x) => <circle key={x} cx={x} cy={-52} r={4} fill={C.amber} />)}<path d="M-46 -78H46" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /><path d="M44 -16h16" stroke={C.ink} strokeWidth={8} strokeLinecap="round" /><At y={-78} s={0.6}><Flame /></At></g>;
}
export function CharcoalStove() {
  return <g><Shadow w={120} /><path d="M-36 0L-30 -34H30L36 0Z" fill={C.steelDark} /><path d="M-12 0V-22H12V0Z" fill={C.ink} /><path d="M-58 -74H58L34 -34H-34Z" fill={C.steel} />{[-38, -14, 10, 34].map((x, i) => <circle key={x} cx={x} cy={-78} r={13} fill={i % 2 ? C.coral : C.ink} />)}<circle cx={-2} cy={-90} r={11} fill={C.ink} /><At y={-88} s={0.55}><Flame /></At></g>;
}
export function Firewood() {
  return <g><Shadow w={150} /><path d="M-66 0Q-70 -36 -42 -38Q-20 -36 -26 0ZM26 0Q20 -36 44 -38Q70 -36 66 0Z" fill={C.steelDark} /><g strokeLinecap="round" strokeWidth={15}><path d="M-88 -8L30 -20" stroke={C.wood} /><path d="M88 -8L-30 -22" stroke={C.woodDark} /><path d="M-40 -6H46" stroke={C.clay} /></g><At y={-20} s={1.15}><Flame /></At></g>;
}
export function ElectricCooker() {
  return <g><Shadow w={130} /><path d="M-58 -6V-44H58V-6Z" fill={C.paper} /><path d="M-58 -20H58V-6H-58Z" fill="#CFDCE3" /><circle cx={34} cy={-26} r={9} fill={C.navy} /><circle cx={-40} cy={-26} r={4} fill={C.coral} /><ellipse cy={-46} rx={44} ry={8} fill={C.coral} /><ellipse cy={-46} rx={26} ry={4} fill={C.amber} /><path d="M58 -14Q90 -10 84 0" stroke={C.ink} strokeWidth={6} fill="none" /></g>;
}
export function CoalSack() {
  return <g><Shadow w={84} /><path d="M-36 0Q-44 -56 -28 -84Q0 -92 28 -84Q44 -56 36 0Z" fill="#CDB07A" /><path d="M-28 -84Q-16 -106 0 -98Q18 -108 28 -84Z" fill={C.ink} /><path d="M-34 -30H34" stroke={C.clay} strokeWidth={6} /></g>;
}
export function WoodBundle() {
  return <g><Shadow w={120} />{[[-30, 14], [0, 14], [30, 14], [-15, 38], [15, 38], [0, 62]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={-y} r={15} fill={C.wood} /><circle cx={x} cy={-y} r={8} fill="#D9A874" /></g>)}</g>;
}

/* ───────────── Food ───────────── */

export function Basket() {
  return (
    <g>
      {[[-40, -58], [-14, -66], [14, -66], [40, -58], [0, -80], [-26, -76], [26, -76]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill={i % 3 === 1 ? C.amber : i % 3 === 2 ? C.leaf : C.coral} />)}
      <path d="M-66 -54H66L48 0H-48Z" fill="#C98F4E" /><path d="M-62 -40H62M-57 -24H57M-52 -10H52M-34 -54L-28 0M0 -54V0M34 -54L28 0" stroke={C.wood} strokeWidth={4} />
      <path d="M-70 -54H70" stroke={C.wood} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
}
export function ShopBag() {
  return (
    <g>
      <path d="M-26 -100h14v-26h-10z" fill={C.leaf} /><path d="M0 -96v-34q8-8 16 0v34z" fill={C.paper} stroke={C.steel} strokeWidth={3} /><path d="M20 -92v-24h24v24z" fill={C.coral} />
      <path d="M-46 -96H50L44 0H-40Z" fill={C.teal} /><path d="M-46 -96H50L49 -82H-45Z" fill="#04838E" />
      <path d="M-18 -72Q2 -36 24 -72" fill="none" stroke={C.paper} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
}
/** A week of plates; n of the seven carry meat. */
export function WeekPlates({ n }: { n: number }) {
  return (
    <g transform="translate(0 -62)">
      {Array.from({ length: 7 }, (_, i) => {
        const row = i < 4 ? 0 : 1, x = row ? (i - 5) * 44 : (i - 1.5) * 44;
        return (
          <g key={i} transform={`translate(${x} ${row ? 26 : -20})`}>
            <circle r={19} fill="#fff" stroke="#C9D6DD" strokeWidth={4} />
            {i < n ? <><path d="M-10 4Q-12 -10 2 -10Q14 -8 10 4Q0 12 -10 4Z" fill={C.clay} /><circle cx={3} cy={-2} r={3} fill="#F3D9C6" /></> : <path d="M-9 6Q-8 -10 9 -8Q10 8 -9 6Z" fill={C.leafLight} />}
          </g>
        );
      })}
    </g>
  );
}
export function Takeaway() {
  return <g><path d="M-44 0L-50 -42H50L44 0Z" fill={C.paper} stroke="#C9D6DD" strokeWidth={4} /><ellipse cy={-44} rx={46} ry={16} fill={C.coral} />{[-24, -4, 18].map((x) => <circle key={x} cx={x} cy={-50} r={5} fill={C.amber} />)}<path d="M8 -58Q20 -84 38 -70Q42 -56 24 -50Z" fill={C.wood} /></g>;
}

export function Umbrella({ a = C.coral, b = C.paper }: { a?: string; b?: string }) {
  return <g><path d="M0 0V-230" stroke={C.woodDark} strokeWidth={8} /><g className="gp-sway"><path d="M-140 -200Q-110 -284 0 -290Q110 -284 140 -200Z" fill={a} /><path d="M-72 -200Q-60 -276 0 -290Q60 -276 72 -200Z" fill={b} /><path d="M-24 -200Q-20 -276 0 -290Q20 -276 24 -200Z" fill={a} /></g></g>;
}
export function Table({ w = 240, h = 84 }: { w?: number; h?: number }) {
  return <g><Shadow w={w} /><path d={`M${-w / 2 + 18} 0V${-h}M${w / 2 - 18} 0V${-h}`} stroke={C.woodDark} strokeWidth={12} /><path d={`M${-w / 2} ${-h}h${w}v16h${-w}z`} fill={C.wood} /></g>;
}
export function Pile({ color, n = 3, r = 13 }: { color: string; n?: number; r?: number }) {
  const out: ReactNode[] = [];
  for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) out.push(<circle key={`${row}-${i}`} cx={(i - (n - row - 1) / 2) * r * 2} cy={-r - row * r * 1.7} r={r} fill={color} stroke={C.ink} strokeOpacity={0.14} strokeWidth={2} />);
  return <g>{out}</g>;
}
export function Yams() {
  return <g>{[[-34, 0, -8], [0, 0, 4], [34, 0, -4], [-16, -24, 6], [18, -24, -6]].map(([x, y, r]) => <path key={`${x}${y}`} transform={`translate(${x} ${y - 13}) rotate(${r})`} d="M-30 -8Q0 -18 32 -8Q38 4 26 11Q-4 16 -28 11Q-38 2 -30 -8Z" fill={y ? C.wood : "#75492C"} stroke={C.woodDark} strokeWidth={2.5} />)}</g>;
}
export function Suya() {
  return <g><Shadow w={210} /><path d="M-84 0V-60M84 0V-60" stroke={C.ink} strokeWidth={10} /><path d="M-100 -92H100L84 -56H-84Z" fill={C.ink} /><path d="M-92 -92H92" stroke={C.coral} strokeWidth={8} />{[-66, -33, 0, 33, 66].map((x) => <g key={x}><path d={`M${x} -92L${x + 8} -152`} stroke="#E2BF8C" strokeWidth={4} />{[0, 1, 2].map((k) => <circle key={k} cx={x + 2 + k * 2} cy={-104 - k * 14} r={9} fill={k % 2 ? C.clay : "#8E3A22"} />)}</g>)}</g>;
}
export function Supermarket() {
  return <g><path d="M-190 0V-200H190V0Z" fill={C.paper} /><path d="M-190 -200H190V-150H-190Z" fill={C.teal} /><path d="M-120 -175H120" stroke={C.paper} strokeWidth={14} strokeLinecap="round" />{[-170, 60].map((x) => <path key={x} d={`M${x} -30V-130h110v100z`} fill={C.glass} />)}<path d="M-46 0V-130H46V0Z" fill={C.deep} /><path d="M0 0V-130" stroke={C.glass} strokeWidth={5} />{[-150, -118, -86, 80, 112, 144].map((x, i) => <path key={x} d={`M${x} -34v-${34 + (i % 3) * 14}h20v${34 + (i % 3) * 14}z`} fill={[C.coral, C.amber, C.leaf][i % 3]} />)}<path d="M-190 0H190V-12H-190Z" fill="#CFDCE3" /></g>;
}
export function RoadSign() {
  return <g><Shadow w={150} /><path d="M-52 0V-150M52 0V-150" stroke={C.steelDark} strokeWidth={9} /><path d="M-100 -230H100V-130H-100Z" fill="#17734A" stroke={C.paper} strokeWidth={6} /><text textAnchor="middle" y={-190} fill="#fff" fontSize={30} fontWeight={700} fontFamily="Space Grotesk, sans-serif">Interstate</text><path d="M-46 -158H40M24 -174L42 -158L24 -142" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
}
export function Hen() {
  return <g className="gp-peck"><path d="M-8 0v-14M6 0v-14" stroke={C.amber} strokeWidth={4} /><path d="M-34 -42Q-26 -12 2 -12Q24 -14 24 -38L28 -54Q12 -62 10 -42Q-6 -30 -34 -42Z" fill={C.paper} /><path d="M14 -56q2-10 7-3q5-7 6 4z" fill={C.coral} /><path d="M28 -50l10 4 -10 3z" fill={C.amber} /><circle cx={21} cy={-50} r={2} fill={C.ink} /></g>;
}
export function Bulb() {
  return <g><circle cy={-76} r={48} fill="#FFD873" opacity={0.35} /><path d="M-20 -42Q-40 -58 -36 -84Q-28 -114 0 -114T36 -84Q40 -58 20 -42Z" fill="#FFE08A" stroke={C.navy} strokeWidth={5} /><path d="M-10 -44L-14 -74 0 -64 14 -74 10 -44" fill="none" stroke={C.amber} strokeWidth={5} /><path d="M-18 -36H18M-18 -24H18M-12 -12H12" stroke={C.steelDark} strokeWidth={9} strokeLinecap="round" /></g>;
}
export function Shirt() {
  return <g><path d="M-28 -114L-70 -92 -56 -58 -38 -66V0H38V-66L56 -58 70 -92 28 -114Q0 -94 -28 -114Z" fill={C.coral} /><path d="M-38 -44H38V-30H-38ZM-38 -20H38V-8H-38Z" fill={C.amber} /><path d="M-28 -114Q0 -94 28 -114" fill="none" stroke={C.navy} strokeWidth={5} /></g>;
}
export function Phone() {
  return <g><path d="M-32 -8V-112Q-32 -120 -24 -120H24Q32 -120 32 -112V-8Q32 0 24 0H-24Q-32 0 -32 -8Z" fill={C.ink} /><path d="M-26 -106H26V-16H-26Z" fill={C.teal} /><path d="M26 -96L4 -74 14 -62 -10 -36" fill="none" stroke="#fff" strokeWidth={4} /></g>;
}
