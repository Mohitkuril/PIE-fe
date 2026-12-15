import { useId } from "react";

/** Mira, the fictional applicant in the sample interview and reports. */
export function Portrait({ avatar = false }: { avatar?: boolean }) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={avatar ? "137 16 226 226" : "0 0 500 350"}
      width="100%" height="100%" preserveAspectRatio="xMidYMid slice"
      aria-hidden="true" focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-wall`} x2="1" y2=".35">
          <stop stopColor="#754841" />
          <stop offset=".5" stopColor="#403238" />
          <stop offset="1" stopColor="#171b28" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop stopColor="#ffca83" stopOpacity=".92" />
          <stop offset=".42" stopColor="#eb813d" stopOpacity=".36" />
          <stop offset="1" stopColor="#f67337" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-hair`} x1=".04" y1=".05" x2=".8" y2=".64">
          <stop stopColor="#96513d" />
          <stop offset=".17" stopColor="#48262a" />
          <stop offset=".44" stopColor="#271923" />
          <stop offset=".86" stopColor="#171421" />
          <stop offset="1" stopColor="#201625" />
        </linearGradient>
        <radialGradient id={`${id}-skin`} cx=".31" cy=".44" r=".76">
          <stop stopColor="#f0ad79" />
          <stop offset=".48" stopColor="#d98858" />
          <stop offset=".79" stopColor="#b56247" />
          <stop offset="1" stopColor="#854037" />
        </radialGradient>
        <linearGradient id={`${id}-neck`} x1=".25" y1=".1" x2=".4" y2="1">
          <stop stopColor="#6a302c" />
          <stop offset=".42" stopColor="#a45139" />
          <stop offset="1" stopColor="#df8957" />
        </linearGradient>
        <radialGradient id={`${id}-flush`}>
          <stop stopColor="#d4432c" stopOpacity=".47" />
          <stop offset="1" stopColor="#d4432c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cotton`} x2=".86" y2=".4">
          <stop stopColor="#fff6dc" />
          <stop offset=".5" stopColor="#f5dfc8" />
          <stop offset="1" stopColor="#c7a491" />
        </linearGradient>
        <linearGradient id={`${id}-jacket`} x1=".05" y1=".15" x2="1" y2=".65">
          <stop stopColor="#ff9b65" />
          <stop offset=".25" stopColor="#f3583d" />
          <stop offset=".72" stopColor="#c03937" />
          <stop offset="1" stopColor="#702135" />
        </linearGradient>
        <linearGradient id={`${id}-metal`} x2=".8" y2=".9">
          <stop stopColor="#f6c49b" />
          <stop offset=".19" stopColor="#806461" />
          <stop offset=".55" stopColor="#423543" />
          <stop offset="1" stopColor="#221f2e" />
        </linearGradient>
        {!avatar && (
          <filter id={`${id}-focus`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        )}
      </defs>

      <rect width="500" height="350" fill={paint("wall")} />
      {!avatar && (
        <g filter={paint("focus")}>
          {/* Warm task lamp and a print on the back wall. */}
          <path fill="#291e29" d="M45 12h103v135H45z" />
          <path fill="#b48470" d="M50 17h93v125H50z" />
          <path fill="#74494c" d="M61 131V64a36 36 0 0172 0v67z" />
          <circle cx="111" cy="62" r="15" fill="#e1a06a" />
          <path fill="#40303a" d="M61 96l27-20 45 34v21H61z" />
          <circle cx="40" cy="201" r="156" fill={paint("lamp")} />
          <path fill="#2a2027" d="M-8 273h191v88H-8z" />
          <path fill="#b16844" d="M-8 268h173v7H-8z" />
          <path stroke="#5d3026" strokeWidth="5" fill="none" d="M45 207v55m-25 3h51" />
          <path fill="#ffa456" d="M22 167h45l16 49H6z" />
          <ellipse cx="44" cy="216" rx="38" ry="6" fill="#ffeab5" />
          <path fill="#fdd093" d="M23 171h33l7 42H10z" />

          {/* Books and a rubber plant silhouetted against the window. */}
          <path fill="#735150" d="M345 129h167v6H345zm16 125h151v6H361z" />
          <path fill="#95533c" d="M386 71h13v57h-13z" />
          <path fill="#d39866" d="M401 61h10v67h-10z" />
          <path fill="#45415b" d="M414 80h16v48h-16z" />
          <path fill="#796370" d="M431 68l11-3 18 59-11 4z" />
          <path stroke="#3b554e" strokeWidth="3" d="M439 219q-2-29 22-59m-22 69q-10-44-32-52" />
          <path fill="#304741" d="M440 207q-13-38-52-34 13 29 52 34m5-18q-3-39 35-45-1 28-35 45m-6 25q14-34 49-21-15 24-49 21" />
          <path fill="#557564" d="M434 193q-24-18-16-45 25 15 16 45m15-1q14-22 37-17-22 19-37 17" />
          <path fill="#945945" d="M415 214h47l-6 39h-34z" />
          <path fill="#d68d5d" d="M415 214h15l3 39h-11z" />
        </g>
      )}

      {/* Silhouette, curls and chair. */}
      <rect x="126" y="199" width="246" height="201" rx="55" fill="#141320" />
      <path fill={paint("hair")} d="M245 32c-46-11-85 30-86 81-1 32 7 42-7 63-17 27 4 42-16 64-9 10-12 28-3 37 32 25 206 25 241-17-26-16-3-42-26-72-13-17 5-43-7-74-8-53-35-89-96-82Z" />
      <path fill="#fc9865" opacity=".83" d="M219 33c-56 23-58 61-58 99-1 56-25 36-13 81-18-36 9-47 8-75-5-47 8-96 63-105Z" />
      <path fill="none" stroke="#b96a4a" strokeWidth="1.7" d="M180 62c-50 57 1 73-35 125-15 22 6 34-17 57" />
      <path fill="none" stroke="#735055" strokeWidth="1.5" d="M310 57c52 47 22 100 43 129 22 30-4 43 18 66" />

      {/* Collar, shirt and neck. */}
      <path fill={paint("jacket")} d="M80 360c9-49 14-76 44-90l74-30 21-23h62l23 23 70 26c32 14 40 46 48 94Z" />
      <path fill={paint("cotton")} d="m193 253 54-11 62 14-21 105h-69Z" />
      <path fill={paint("neck")} d="M222 190c1 33-1 45-19 60 5 16 21 34 47 34 25 0 42-17 48-34-17-10-22-26-20-60Z" />
      <path fill="#74312a" d="M222 201q12 34 60 36-6-17-4-36Z" />
      <path fill="none" stroke="#ffcf8b" strokeWidth="1.6" d="M211 243q10 31 40 33 28-2 39-32" />
      <circle cx="251" cy="276" r="3" fill="#ffdf9f" />
      <path fill="none" stroke="#fff3d9" strokeWidth="4" d="M201 254c22 57 83 46 98 0" />
      <path fill="#9b3034" d="M208 233l-45 44 23 12-15 14 41 47h22zm80 5 41 46-18 8 18 16-39 42h-24Z" />
      <path fill="#ff7750" d="m215 221-17 17-25 35 27 15-14 16 47 48-23-103Z" />
      <path fill="#e44b3d" d="m282 222 22 16 23 35-26 15 15 16-50 48 22-103Z" />
      <path fill="#ffaf79" d="m215 222-37 51 22 15-31-13 25-40Zm-91 48c-17 7-36 27-43 79 18-53 18-59 64-87Z" />
      <path fill="#8e2630" opacity=".74" d="M135 299q4 27 25 51h-16zm230-15q-12 50-30 66h17Z" />

      {/* The headband sits behind the front hairline. */}
      <path d="M162 139C148-8 341-14 337 137" fill="none" stroke="#17151e" strokeWidth="14" />
      <path d="M162 131C148-8 341-14 337 137" fill="none" stroke={paint("metal")} strokeWidth="6" />
      <path d="M163 100C175 24 241 13 275 27" fill="none" stroke="#ffc89a" strokeWidth="2" />
      <path fill={paint("skin")} d="M186 110c2-42 32-60 65-60 40 0 65 23 65 66l-6 42c-3 25-14 39-34 54-11 9-17 12-26 12-9 0-14-3-28-13-20-15-29-27-32-55Z" />
      <path fill="#ffbf85" opacity=".69" d="M186 108c0 61 11 83 45 109-34-32-37-54-37-87l8-31Z" />
      <path fill="#7f362d" opacity=".38" d="M195 117c18-9 53-43 61-52 15 37 50 36 46 65-6 34 10 42-19 75 20-15 28-34 30-64l6-35-48-60-60 14Z" />
      <ellipse cx="219" cy="166" rx="25" ry="19" fill={paint("flush")} />
      <ellipse cx="287" cy="163" rx="23" ry="19" fill={paint("flush")} />
      <path fill={paint("hair")} d="M173 155C150 69 209 13 248 39c48-21 106 28 78 117l-13 7c5-69-43-57-58-104-6 26-63 52-64 75l-1 26Z" />
      <path fill="#56302c" d="M171 133c-4-45 18-92 64-89-34 8-56 39-64 89Z" />
      <path fill="#7b3f32" d="M181 111q8-52 61-61c-26 10-45 26-61 61Z" />
      <path fill="none" stroke="#cc6942" strokeWidth="1.3" d="M184 94q19-45 53-46m-41 63c10-23 43-27 53-53" />
      <path fill="none" stroke="#573034" strokeWidth="3" d="M262 49q13 30 40 46m-26-47q34 15 44 52" />

      {/* Brows, eyes and reflected light. */}
      <path fill="#352022" d="M204 127q11-16 34-6c4 2 2 7-2 5-15-6-21-4-32 1Zm60-7q24-13 36 2c-13-5-18-4-33 2-4 2-7-1-3-4Z" />
      {[0, 1].map(side => (
        <g key={side} transform={side ? "translate(280 137)" : "translate(224 140)"}>
          <g transform={side ? "scale(-1 1)" : undefined}>
            <path d="M-15-5Q-4-17 11-6" fill="none" stroke="#954a39" strokeWidth="1.7" />
            <path d="M-15 0Q-3-10 14 1q-13 9-29-1Z" fill="#ffe7d8" />
            <path d="M-19-5q6 1 9-1c10-5 18-1 25 8C4-5-4-6-15 1Z" fill="#28151d" />
            <path d="M-13 6q9 7 19 2" fill="none" stroke="#a54d33" strokeWidth="1.3" />
          </g>
          <circle r="5.8" fill="#482323" />
          <circle r="3.7" fill="#1d121a" />
          <circle cx="-2" cy="-2.3" r="1.5" fill="#fff6da" />
        </g>
      ))}
      <path fill="#a64c36" d="M257 136c-1 18 13 28 4 34l-8 2c14-8 1-11 4-36Z" />
      <path d="M245 167q-6 0 0 3l6 1m6 0 6-2" fill="none" stroke="#833527" strokeWidth="2" strokeLinecap="round" />
      <path d="M251 150q0 8-4 13l6-1Z" fill="#ffc78a" opacity=".75" />
      <path fill="#9d3732" d="M230 181c11 4 16-2 22 1 7-4 14 2 25-4-12 22-34 24-47 3Z" />
      <path fill="#5e2026" d="M230 181q24 8 47-3c-11 15-33 18-47 3Z" />
      <path fill="#ffebd6" d="M234 183q21 5 38-2-15 13-38 2Z" />
      <path d="M244 193q10 3 16-1" fill="none" stroke="#f28164" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M243 203q9-5 19-1" fill="none" stroke="#a74b38" strokeWidth="2" />

      {[0, 1].map(side => (
        <g key={side} transform={side ? "translate(500 -2) scale(-1 1)" : undefined}>
          <g transform="rotate(-8 174 149)">
            <rect x="158" y="120" width="32" height="62" rx="15" fill="#0e0f1a" />
            <rect x="157" y="123" width="20" height="55" rx="9" fill={paint("metal")} />
            <rect x="153" y="130" width="16" height="40" rx="8" fill="#342c39" />
            <path d="M162 129q-9 0-8 19v9" stroke="#f4aa74" strokeWidth="2" fill="none" />
            <path d="M161 146v10" stroke="#ffbc92" strokeWidth="3" strokeLinecap="round" />
          </g>
          <circle cx="190" cy="177" r="3" fill="#ffdf97" />
          <ellipse cx="190" cy="185" rx="4" ry="8" stroke="#ffcc76" strokeWidth="2" fill="none" />
          <path fill="#19141f" d="M191 171c17 28 4 56-10 65-10 8-21 25-11 41-25-18 7-49 13-62 8-17-4-23 8-44Z" />
          <path d="M193 182c18 46-41 54-19 89" stroke="#6a3933" strokeWidth="1.5" fill="none" />
        </g>
      ))}
    </svg>
  );
}
