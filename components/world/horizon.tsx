"use client";

/** Background silhouettes. Your state decides which part of Nigeria sits behind your day. */
import { At, C } from "./art";

export type Region = "lagos" | "abuja" | "north" | "plateau" | "west" | "east" | "delta" | "all";

const REGION_STATES: Record<Exclude<Region, "all">, string[]> = {
  lagos: ["Lagos"],
  abuja: ["FCT (Abuja)", "Nasarawa", "Niger", "Kogi"],
  north: ["Kano", "Katsina", "Jigawa", "Kaduna", "Kebbi", "Sokoto", "Zamfara", "Borno", "Yobe", "Bauchi", "Gombe"],
  plateau: ["Plateau", "Adamawa", "Taraba", "Benue"],
  west: ["Oyo", "Ogun", "Osun", "Ondo", "Ekiti", "Kwara"],
  east: ["Enugu", "Anambra", "Abia", "Ebonyi", "Imo", "Cross River"],
  delta: ["Rivers", "Bayelsa", "Delta", "Akwa Ibom", "Edo"],
};
export function regionOf(state: string): Region {
  for (const [r, list] of Object.entries(REGION_STATES)) if (list.includes(state)) return r as Region;
  return "all";
}

type P = { far: string; near: string; lights?: boolean };

function Windows({ x, y, w, h, on }: { x: number; y: number; w: number; h: number; on?: boolean }) {
  if (!on) return null;
  const out = [];
  for (let i = 0; i < Math.floor(w / 18); i++) for (let j = 0; j < Math.floor(h / 24); j++)
    if ((i * 7 + j * 5 + x) % 4 === 0) out.push(<path key={`${i}${j}`} d={`M${x + 6 + i * 18} ${y + 10 + j * 24}h8v10h-8z`} fill="#FFD873" opacity={0.8} />);
  return <>{out}</>;
}
function Towers({ list, fill, on }: { list: [number, number, number][]; fill: string; on?: boolean }) {
  return <>{list.map(([x, w, h]) => <g key={x}><path d={`M${x} 780V${780 - h}h${w}V780z`} fill={fill} /><Windows x={x} y={780 - h} w={w} h={h - 90} on={on} /></g>)}</>;
}
const palm = (x: number, h: number, fill: string) => (
  <g key={x} transform={`translate(${x} 780)`} fill={fill}>
    <path d={`M-5 0Q6 ${-h / 2} -2 ${-h}h6Q14 ${-h / 2} 7 0z`} />
    {[-165, -128, -90, -52, -15, 15, 195].map((a) => <path key={a} transform={`translate(1 ${-h}) rotate(${a})`} d="M0 0Q30 -20 68 6Q34 -4 0 6z" />)}
  </g>
);
const acacia = (x: number, s: number, fill: string) => (
  <g key={x} transform={`translate(${x} 780) scale(${s})`} fill={fill}><path d="M-6 0L-3 -70 -40 -112h10L2 -84 34 -114h10L8 -66 10 0z" /><path d="M-100 -108Q-60 -150 4 -146T104 -108Q50 -96 0 -104T-100 -108z" /></g>
);

/** The great dome of rock north of Abuja, drawn from imagination rather than traced. */
const Rock = ({ x = 0, s = 1, fill, line }: { x?: number; s?: number; fill: string; line: string }) => (
  <At x={x} y={780} s={s}><path d="M-300 0Q-286 -150 -236 -236Q-190 -330 -70 -344Q60 -360 150 -300Q236 -250 262 -120L300 0Z" fill={fill} /><g stroke={line} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.6}><path d="M-120 -322Q-150 -200 -140 -70M-40 -334Q-60 -220 -36 -120M50 -330Q52 -210 84 -90M136 -286Q160 -190 168 -100" /></g></At>
);

export function Horizon({ region, far, near, lights }: P & { region: Region }) {
  switch (region) {
    case "lagos":
      return (
        <g>
          <Towers fill={far} on={lights} list={[[60, 90, 250], [170, 70, 340], [560, 80, 300], [660, 110, 210], [800, 70, 390], [890, 90, 280], [1010, 60, 340], [1090, 110, 240], [1230, 80, 420], [1330, 100, 290], [1450, 80, 350]]} />
          {/* lagoon and long bridge */}
          <path d="M-60 690H1660V790H-60Z" fill={near} />
          <path d="M-60 716H1660M100 742h180M620 738h240M1100 750h260" stroke="#fff" strokeOpacity={0.18} strokeWidth={4} />
          <path d="M-60 640H1660V656H-60Z" fill={near} />
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${i * 96 - 20} 652h14v74h-14z`} fill={near} />)}
          <path d="M1180 640L1250 470 1320 640M1250 470V640" stroke={near} strokeWidth={7} fill="none" />
          {palm(690, 150, near)}{palm(1460, 170, near)}
        </g>
      );
    case "abuja":
      return (
        <g>
          <Rock x={1180} s={1.15} fill={far} line={near} />
          <Towers fill={far} on={lights} list={[[120, 90, 190], [250, 70, 260], [600, 90, 200], [710, 60, 250]]} />
          <g fill={near}>
            <path d="M700 780V640h210v140z" /><path d="M720 640Q722 540 805 528Q888 540 890 640z" /><path d="M802 536v-40h6v40z" />
            {[672, 924].map((x) => <path key={x} d={`M${x} 780V500l8-34 8 34V780z`} />)}
          </g>
          <path d="M-60 780Q240 690 620 750T1660 730V800H-60Z" fill={near} />
        </g>
      );
    case "north":
      return (
        <g>
          <path d="M-60 780Q300 660 760 720T1660 690V800H-60Z" fill={far} />
          <g fill={far}><path d="M780 760V560h50V460l22-22 22 22v300zM900 760V620h210v140z" /><path d="M930 620q0-70 74-76 74 6 74 76z" /></g>
          {/* mud-walled city with pinnacles */}
          <path d="M600 790V680l12-34 12 34h60l12-34 12 34h90l12-40 12 40h70V640l14-46 14 46v40h80l12-40 12 40h90l12-34 12 34h70V640l14-46 14 46v40h110l12-34 12 34V790z" fill={near} />
          {acacia(470, 1.2, near)}{acacia(1500, 1, near)}{acacia(180, 0.9, near)}
          <path d="M-60 780Q500 740 900 770T1660 760V800H-60Z" fill={near} />
        </g>
      );
    case "plateau":
      return (
        <g>
          <path d="M-60 780L120 620 260 660 420 520 580 600 760 500 930 610 1080 480 1240 590 1400 520 1660 660V800H-60Z" fill={far} />
          <g fill={near}>{[[700, 60, 46], [790, 80, 60], [770, 50, 150], [1280, 90, 64], [1380, 70, 50], [1320, 56, 160], [1332, 40, 238], [300, 80, 60]].map(([x, r, h]) => <ellipse key={`${x}${h}`} cx={x} cy={780 - h} rx={r} ry={r * 0.72} />)}</g>
          <path d="M-60 780Q420 720 860 752T1660 740V800H-60Z" fill={near} />
          {acacia(1080, 0.9, near)}
        </g>
      );
    case "west":
      return (
        <g>
          <path d="M-60 780Q160 560 460 610T960 560T1660 600V800H-60Z" fill={far} />
          {/* a hillside of rust-brown roofs */}
          {Array.from({ length: 34 }, (_, i) => {
            const row = i % 3, x = 560 + Math.floor(i / 3) * 92 + row * 34, y = 650 + row * 40 - ((x * 13) % 18);
            return <g key={i}><path d={`M${x - 34} ${y + 44}V${y + 4}h72v40z`} fill={near} /><path d={`M${x - 44} ${y + 8}l18-28h56l18 28z`} fill={C.roof} opacity={lights ? 0.35 : 0.6} />{lights && i % 2 === 0 && <path d={`M${x - 6} ${y + 16}h12v12h-12z`} fill="#FFD873" />}</g>;
          })}
          <path d="M1010 640V520h20v-34l12-22 12 22v34h20v120z" fill={near} />
          <path d="M-60 780Q400 730 900 768T1660 750V800H-60Z" fill={near} />{palm(500, 170, near)}
        </g>
      );
    case "east":
      return (
        <g>
          <path d="M-60 780V640Q160 540 360 620T760 540T1140 580T1660 520V800H-60Z" fill={far} />
          <path d="M-60 780Q240 660 560 710T1120 680T1660 690V800H-60Z" fill={near} />
          {[620, 700, 1190, 1330, 1420, 210].map((x, i) => palm(x, 180 + (i % 3) * 44, near))}
        </g>
      );
    case "delta":
      return (
        <g>
          <path d="M-60 780V640Q70 590 160 630T400 610T640 630T900 600T1160 632T1400 600T1660 630V800H-60Z" fill={far} />
          <path d="M-60 700H1660V800H-60Z" fill={near} /><path d="M80 728h220M700 722h260M1180 742h300M560 760h160" stroke="#fff" strokeOpacity={0.2} strokeWidth={4} />
          <g fill={far}>{[760, 1280].map((x) => <g key={x}><path d={`M${x - 60} 650l24-50h90l24 50z`} /><path d={`M${x - 46} 648h110v44h-110zM${x - 40} 690v36h8v-36zM${x + 50} 690v36h8v-36z`} /></g>)}</g>
          <path d="M960 726q90 26 190 0l-20 24h-150z" fill={C.woodDark} />
          {palm(640, 210, far)}{palm(1460, 230, far)}
        </g>
      );
    default:
      return (
        <g>
          <Rock x={1290} s={0.95} fill={far} line={near} />
          <Towers fill={far} on={lights} list={[[90, 80, 230], [190, 60, 300], [640, 70, 250], [730, 60, 330], [810, 80, 210]]} />
          <path d="M-60 780Q260 650 620 720T1160 700T1660 720V800H-60Z" fill={near} />{palm(560, 200, near)}{palm(960, 230, near)}{palm(1500, 190, near)}
        </g>
      );
  }
}
