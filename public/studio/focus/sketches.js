// Visual annotations for the five existing posts. Titles and links come from the homepage.
const lines = (n, fn) => Array.from({length:n}, (_, i)=>fn(i)).join('');
const diagram = (content) => `<svg class="j-sketch" viewBox="0 0 300 290" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;

const capture = diagram(`
  <g transform="rotate(-7 145 148)">
    <rect x="58" y="46" width="172" height="201" rx="3" fill="#e1dafa" stroke="#6752a2" stroke-dasharray="6 5"/>
    <path d="M75 100h130M75 114h65M75 205h135M75 218h104" stroke="#665897"/>
  </g>
  <rect x="72" y="38" width="156" height="209" rx="3" fill="#f2f0e5"/>
  <path d="M88 57h44m9 0h17M88 64h28M88 220h88m-88 8h69"/>
  <path d="M86 124l32-40 19 29 24-36 47 47zm18-22 14-18 9 14-8-4-4 9-5-3" stroke="#413961"/>
  <circle cx="189" cy="81" r="11" fill="#ed7452" stroke="none"/>
  <g class="j-match" fill="#c6b6ff" stroke="none">
    <rect class="j-source" x="147" y="139" width="48" height="24" rx="3"/>
    <rect class="j-target" x="141" y="174" width="42" height="24" rx="3"/>
  </g>
  <g font-size="18" font-weight="650" fill="#231f32" stroke="none">
    <text x="89" y="157">Näen</text><text x="149" y="157">talon.</text>
    <text x="89" y="193" lang="zh" font-family="system-ui, sans-serif">我看见房子。</text>
  </g>
  <path class="j-accent" stroke-width="4" d="M52 56V23h32m131 0h32v33M52 231v32h32m131 0h32v-32"/>
  <path class="j-flow j-noun" d="M198 153c28 4 25 36-9 36m7-7-7 7 9 5" pathLength="1" stroke="#7151fe" stroke-width="3"/>
  <path class="j-verb" d="M82 153c-28 4-25 36 0 36m-7-7 7 7-9 5" stroke="#7151fe" stroke-width="3"/>
  <path class="j-pointer" d="M178 158l22 4-9 4 4 8-5 2-4-7-5 7z" fill="#262332" stroke-width="1"/>
  <g fill="transparent" stroke="none">
    <rect x="58" y="130" width="85" height="81" data-word="verb"/>
    <rect x="143" y="130" width="90" height="81" data-word="noun"/>
  </g>
  <path d="M19 93Q16 65 34 49m-14 3 14-4-3 15" stroke="#b85135"/>
  <circle r="4" cx="197" cy="228" fill="#6944f0" stroke="none"/>
  <circle r="4" cx="211" cy="228" fill="#6944f0" stroke="none"/>
`);

const sync = diagram(`
  <g transform="rotate(-6 100 130)">
    <rect x="18" y="58" width="175" height="141" rx="6" fill="#d8cffb"/>
    <path d="M18 86h175M38 115h45m-45 11h34m-34 11h60"/>
    <path d="M43 160l-8 7 8 7m27-14 8 7-8 7m-17 4 8-24" stroke-width="3" class="j-accent"/>
    ${lines(3,i=>`<circle cx="${32+i*10}" cy="73" r="2" fill="#473279"/>`)}
    <rect x="115" y="94" width="68" height="72" rx="5" fill="#f7f3e7"/>
    <path d="M130 112h37m-37 10h22m-22 10h36" stroke-width="3"/>
  </g>
  <g transform="rotate(8 228 162)">
    <rect x="178" y="74" width="99" height="174" rx="15" fill="#f8f6e8" stroke-width="3"/>
    <path d="M211 83h32m-30 155h29" stroke-width="4"/>
    <rect x="187" y="110" width="81" height="53" rx="3" fill="#7254dc" stroke="none"/>
    <path d="M198 124h55m-55 12h27m-27 11h43" stroke="white" stroke-width="3"/>
    <path d="M190 180h48m-48 12h58m-58 12h34"/>
    <path class="j-check" pathLength="1" d="m242 214 6 6 11-16" stroke="#ce5736" stroke-width="4"/>
  </g>
  <path class="j-flow" pathLength="1" d="M109 38Q176-10 239 48l-2-17m2 17-17-1M174 248q-59 35-96-25m1 19-1-19 16 6" stroke="#7254dc" stroke-width="3"/>
`);

const ocr = diagram(`
  <g transform="rotate(-9 115 108)">
    <path fill="#f8f5e7" d="M35 48h179v139H35z"/>
    <path d="M52 67h112M52 79h85m10 0h32M52 141h32m9 0h89m-130 14h72"/>
    <path d="M48 91h103v40H48z" fill="#d9cbff" stroke="none"/>
    <text stroke="none" fill="#24172b" x="55" y="121" font-size="32" font-weight="700">järvi</text>
    <path class="j-accent" d="M48 99v-8h8m86 0h9v8m0 23v9h-8m-87 0h-8v-9" stroke-width="3"/>
  </g>
  <path class="j-accent" d="M173 94q68 0 65 54m-11-13 11 13 10-13" stroke-width="3" stroke-dasharray="5 6"/>
  <g class="j-word" transform="rotate(6 162 215)">
    <rect x="87" y="158" width="183" height="97" rx="5" stroke-width="2.5" fill="#e6dfff"/>
    <text x="102" y="201" stroke="none" fill="#271c2f" font-size="32" font-weight="700">lake</text>
    <path d="M104 222h60M104 233h41"/>
    ${lines(3,i=>`<path class="j-accent" stroke-width="2.5" d="M192 ${205+i*10}q8-10 16 0t16 0t16 0t16 0"/>`)}
    <circle cx="225" cy="182" r="9" stroke="none" fill="#e66f4c"/>
  </g>
`);

const vfx = diagram(`
  <g stroke-width="1.3" opacity=".6">
    ${lines(7,i=>`<path d="M${18+22*i} ${190-i*11}l132 66 M${18+22*i} ${190+i*11}l132-66"/>`)}
  </g>
  <ellipse cx="149" cy="194" rx="85" ry="38" stroke-width="3" stroke="#6048aa" fill="#ded6f8" />
  <ellipse cx="149" cy="194" rx="68" ry="29" stroke-dasharray="4 7" class="j-accent"/>
  <g class="j-burst">
    <path d="M149 207q-31-12-52-102l34 49 18-117 22 107 42-49q-8 76-64 112Z" fill="#647cf9" stroke-width="2.6"/>
    <path d="m149 197-9-33 10-47 10 46z" fill="#fffdf3" stroke="none"/>
  </g>
  <g class="j-feedback" stroke-width="2.4">
    <path d="M54 120l3-24-20-10 23-5 6-24 10 23 25 3-22 12 4 26-15-16Z" fill="#ed6049"/>
    <path d="M220 57h18v16h16v18h-16v16h-18V91h-16V73h16Z" fill="#55bd8c"/>
    ${lines(12,i=>`<rect transform="translate(${32+i*21} ${32+18*Math.sin(i*1.25)+i}) rotate(45)" width="${4+i%4}" height="${4+i%4}" fill="${i<5?'#ed6049':i<8?'#647cf9':'#55bd8c'}" stroke="none"/>`)}
  </g>
  <path d="M62 179q-40-84 30-73m-13-9 13 9-14 5M226 200q39-28 45-63" stroke-dasharray="4 6"/>
`);

const gameAI = diagram(`
  <g transform="translate(149 134) scale(1 .63) rotate(45) translate(-87 -87)">
    <rect width="175" height="175" fill="#fbf8ef"/>
    ${lines(6,i=>`<path d="M0 ${i*35}h175M${i*35} 0v175" stroke-width="1.8"/>`)}
    <path class="j-flow" pathLength="1" d="M0 140h70V35h70" stroke="#7d59eb" opacity=".27" stroke-width="28" transform="translate(17 18)"/>
    <path d="M0 140h70V35h70m-18-11 18 11-18 12" stroke="#6540e0" stroke-width="4" transform="translate(17 18)" stroke-dasharray="6 5"/>
    <path d="M106 71h34v69h-34zM35 35h34v35H35z" fill="#b9b4a8"/>
  </g>
  <ellipse cx="50" cy="134" rx="17" ry="9" fill="#272437"/>
  <path d="M37 134v-25h26v25q-13 9-26 0" fill="#7957f4"/>
  <ellipse cx="50" cy="108" rx="13" ry="7" fill="#dbcfff"/>
  <circle cx="223" cy="151" r="11" fill="#e97656"/>
  <path d="M212 140l22 22m-22 0 22-22M59 190q18 48 69 57m-10-12 10 12-15 6" stroke="#bb4b32" stroke-width="3"/>
`);

export const pages = [
  [capture,'Computer vision','5 min','Word alignment','How can a tap link a Finnish word to its Chinese meaning?','Tap to find the match'],
  [sync,'Cloud sync','4 min','Extension to app','How does a word saved in Chrome reach your phone?','Save once, study later'],
  [ocr,'AI · OCR','8 min','Beyond OCR','How can a browser read text in a busy image?','From print to practice'],
  [vfx,'Unity · VFX','3 min','Visual effects','Can you tell an attack from a heal at a glance?','Three kinds of feedback'],
  [gameAI,'Game AI','6 min','Choosing a move','When should a unit retreat or protect an ally?','Compare the paths']
];
