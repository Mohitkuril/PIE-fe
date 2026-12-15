import { useId } from "react";
import { AudioLines, BadgeCheck, Check, FileSearch } from "lucide-react";
import { Portrait } from "../new2/Portrait";
import { Waveform } from "../new2/Waveform";
import "../new2/brain.css";

// The four paths of docs/brand/pielogo.svg in its original 24-unit coordinate system.
const mark = [
  "M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z",
  "M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z",
  "M12 18V11.5C12 9.5 10.5 8.5 9 8.5",
  "M12 11.5C12 9.5 13.5 8.5 15 8.5",
];

const traces = [
  "M0 212H109Q120 212 129 221L160 252Q169 261 180 261H236",
  "M0 318H96Q106 318 117 307L130 294Q138 286 148 286H220",
  "M250 0V56Q250 63 257 70L279 92V151",
  "M477 0V54L414 117V182",
  "M660 166H558L490 234H438",
  "M660 193H571L502 262H435",
  "M660 487H436L384 435V370",
  "M192 540V489L239 442V376",
  "M335 540V451L305 421V366",
];
const connections = [
  "M112 113H176Q184 113 193 122L238 167",
  "M430 345L477 392Q486 401 498 401H575",
  "M257 358L197 418Q188 427 179 427H87",
];

function Brain() {
  const id = useId();
  const ref = (suffix: string) => `url(#${id}-${suffix})`;
  return (
    <svg className="ph-core" viewBox="0 0 660 540" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + "-ruby"} gradientUnits="userSpaceOnUse" x1="6" y1="1" x2="16" y2="23">
          <stop stopColor="#ffaf84" />
          <stop offset=".27" stopColor="#ff5021" />
          <stop offset=".5" stopColor="#e01a21" />
          <stop offset=".76" stopColor="#ff5532" />
          <stop offset="1" stopColor="#aa0924" />
        </linearGradient>
        <linearGradient id={id + "-light"} gradientUnits="userSpaceOnUse" x1="1" y1="0" x2="22" y2="19">
          <stop stopColor="#ff9075" />
          <stop offset=".28" stopColor="#fff6da" />
          <stop offset=".5" stopColor="#ff8960" />
          <stop offset=".74" stopColor="#ffe3c8" />
          <stop offset="1" stopColor="#ff3928" />
        </linearGradient>
        <radialGradient id={id + "-glass"} cx=".43" cy=".34" r=".72">
          <stop stopColor="#ff5231" stopOpacity=".15" />
          <stop offset=".79" stopColor="#f73021" stopOpacity=".05" />
          <stop offset="1" stopColor="#ff7045" stopOpacity=".36" />
        </radialGradient>
        <g id={id + "-shape"}>{mark.map(d => <path key={d} d={d} />)}</g>
      </defs>
      <g className="ph-traces" stroke="currentColor">
        {traces.map(d => <path key={d} d={d} />)}
        <circle cx="330" cy="270" r="216" strokeDasharray="1 7" strokeWidth="5" />
        <circle cx="330" cy="270" r="197" />
        {[[109,212], [558,166], [571,193], [436,487], [239,442], [148,286], [414,117]].map(([cx,cy]) =>
          <circle key={cx} cx={cx} cy={cy} r="3.5" fill="currentColor" />)}
      </g>
      {connections.map(d => (
        <g key={d} strokeLinecap="round">
          <path d={d} stroke="var(--red)" strokeOpacity=".52" strokeWidth="1.4" />
          <path className="ph-current" pathLength="100" d={d} stroke="#ffb08a" strokeWidth="3" strokeDasharray="9 91" />
        </g>
      ))}
      <g className="ph-brain">
        <g transform="translate(160 96) scale(14.15)" strokeLinejoin="round" strokeLinecap="round">
          <use href={"#" + id + "-shape"} stroke="#ff260e" strokeWidth="2.4" className="ph-halo" />
          {mark.slice(0,2).map(d => <path key={d} d={d} fill={ref("glass")} />)}
          {Array.from({length: 9}, (_, i) => (
            <use key={i} href={"#" + id + "-shape"} y={(9-i)*.106}
              stroke={i % 2 ? "#ca1921" : "#761022"} strokeWidth="1.83" />
          ))}
          <use href={"#" + id + "-shape"} stroke={ref("ruby")} strokeWidth="1.92" />
          <use href={"#" + id + "-shape"} stroke={ref("light")} strokeWidth="1.68" />
          <use href={"#" + id + "-shape"} stroke={ref("ruby")} strokeWidth="1.55" />
          <use href={"#" + id + "-shape"} stroke="#ff260e" strokeWidth=".86" />
          <use href={"#" + id + "-shape"} stroke={ref("light")} strokeWidth=".28" />
          {mark.map(d => <path className="ph-synapse" key={d} d={d} pathLength="100"
            stroke="#fff4d7" strokeWidth=".17" strokeDasharray="13 87" />)}
        </g>
      </g>
      {[[238,167],[430,345],[257,358]].map(([cx,cy]) =>
        <circle key={cx} cx={cx} cy={cy} r="5" stroke="#ff3926" strokeWidth="2" fill="#fff6e4" />)}
    </svg>
  );
}

export function NewHeroVisual() {
  return (
    <div className="ph-machine">
      <Brain />
      <a className="ph-float ph-cv" href="#pie">
        <span><FileSearch size={18} /> CV screening</span>
        <small><Check size={13} /> React <Check size={13} /> TypeScript</small>
      </a>
      <a className="ph-float ph-voice" href="#hire">
        <span><AudioLines size={18} /> AI interview</span>
        <Waveform />
      </a>
      <a className="ph-float ph-ready" href="#together">
        <span className="ph-avatar"><Portrait avatar /></span>
        <span>Report ready <BadgeCheck size={17} /></span>
      </a>
    </div>
  );
}
