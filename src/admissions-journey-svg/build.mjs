/**
 * בונה את admissions-journey.svg: קובץ SVG אחד, עם אנימציה, בלי JavaScript.
 * הקובץ מקבל את מספר השלב האחרון שהושלם אחרי # בכתובת (0 עד 8).
 *
 * מריצים אחרי כל שינוי בהגדרות שכאן:
 *   node src/admissions-journey-svg/build.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ── הגדרות ───────────────────────────────────────────────────────────────────

const VIEWBOX = { width: 340, height: 460 };
const ORIGIN = { x: 184.2, y: 40.4 };
const RADIUS = { milestone: 27, task: 12 };
/** הרווח בין העצירה לתווית שמתחתיה */
const LABEL_GAP = 2;
/** כמה ההילה בולטת מעבר לעצירה כשהיא מלאה */
const HALO_SIZE = { milestone: 7, task: 5 };

const COLORS = {
  track: "#dfe6ea",
  walked: "#7ba3e0",
  idle: "#b5c0c8",
  check: "#5aa846",
  label: "#171c23",
  labelTask: "#6b7680",
};

/** משך התנועה של הקו, בשניות, והקצב שלה (לאט, מהר, לאט) */
const MOVE_SECONDS = 1.8;
const EASING = [0.65, 0, 0.35, 1];
/** כמה זמן לוקח לעצירה להתמלא כשהקו מגיע אליה */
const FILL_SECONDS = 0.25;
/** משך פעימה אחת של ההילה סביב העצירה הנוכחית */
const PULSE_SECONDS = 1.4;
/** עד לאן הקו ממשיך אחרי השלב האחרון שהושלם, כשהשלב הבא הוא אבן דרך */
const LEAD = 0.045;

/**
 * השלבים לפי הסדר. המספר שהקובץ מקבל הוא המיקום ברשימה: 0 הוא "התחלה".
 * path הוא קטע המסלול מהעצירה הקודמת, בפקודות SVG מוחלטות מסוג L ו-C.
 * הקטעים נמדדו מהעיצוב המקורי: הקו נדגם מהתמונה והותאמו לו עקומות רציפות,
 * כך שכל קטע ממשיך את הכיוון שבו הקטע הקודם הסתיים.
 */
const STEPS = [
  { label: "התחלה", kind: "milestone", icon: "flag", color: "#f0a26b" },
  {
    label: "לומדת הכנה",
    kind: "task",
    path:
      "C 179.4 39.6 164.3 36.8 155.1 35.5 C 145.9 34.2 137.9 32.8 129 32.5 C 120.1 32.3 110.6 32.4 101.6 34.1 C 92.6 35.7 82.7 37.7 75.1 42.2 C 67.5 46.7 59.8 53.6 56 61.2 C 52.1 68.8 51 79.2 52 87.8 C 53.1 96.5 57 106.1 62.4 113 C 67.8 119.9 76.4 125.8 84.6 129.1",
  },
  {
    label: "יום ההרשמה",
    kind: "milestone",
    icon: "scroll-text",
    color: "#d96f7b",
    path:
      "C 92.8 132.4 102.4 132.6 111.7 132.9 C 120.9 133.3 130.4 132.1 140 131.2 C 149.7 130.3 160.2 128.2 169.7 127.5 C 179.1 126.8 187.7 127 196.7 126.9",
  },
  {
    label: "יום ההערכה",
    kind: "task",
    path:
      "C 205.7 126.8 215.5 126.1 223.7 126.7 C 232 127.3 238.8 127.9 246.2 130.4 C 253.6 132.9 262.5 136.5 268.3 141.8 C 274.2 147.2 279.3 154.8 281.4 162.4 C 283.5 170 283.3 179.7 281.1 187.2 C 278.8 194.8 273.5 202 267.9 207.7 C 262.3 213.5 255.2 218.7 247.4 221.5",
  },
  {
    label: "שאלון העדפות",
    kind: "task",
    path:
      "C 239.6 224.2 230.1 223.8 221 224.3 C 212 224.7 202.3 224.5 193 224.1 C 183.7 223.6 174.4 222.6 165.1 221.7 C 155.9 220.9 146.2 219.6 137.5 218.8",
  },
  {
    label: "ראיונות",
    kind: "milestone",
    icon: "clipboard-check",
    color: "#e68bab",
    path:
      "C 128.8 218.1 121.2 217.6 113 217.5 C 104.8 217.4 96.5 217.3 88.3 218.1 C 80.1 218.9 71.8 220.1 64 222.3 C 56.1 224.5 47.6 227 41 231.5 C 34.5 235.9 28 242.1 24.7 248.9 C 21.4 255.8 19.6 265.2 21.1 272.5 C 22.6 279.9 27.8 287.3 33.7 293.2",
  },
  {
    label: "הודעת קבלה",
    kind: "milestone",
    icon: "puzzle",
    color: "#a98bdc",
    path:
      "C 39.7 299.1 48.7 304.3 56.8 307.9 C 64.9 311.5 73.6 313.4 82.4 314.8 C 91.2 316.3 100.6 316.3 109.6 316.4 C 118.6 316.5 127.4 316 136.4 315.4 C 145.3 314.8 154.4 313.4 163.3 312.7 C 172.1 312 180.4 311.7 189.6 311.2",
  },
  {
    label: "רישום לקורסים",
    kind: "task",
    path:
      "C 198.8 310.7 209.2 309.8 218.5 309.7 C 227.8 309.7 236.3 309.8 245.3 310.9 C 254.3 312 263.9 313.3 272.7 316.2 C 281.4 319 291 322.3 297.7 328.1 C 304.4 333.8 310.9 342.3 312.8 350.5 C 314.7 358.8 313 370.1 309 377.7 C 305 385.3 296.4 391.8 288.6 396.1 C 280.9 400.4 271.1 401.4 262.5 403.4",
  },
  {
    label: "פתיחת השנה",
    kind: "milestone",
    icon: "award",
    color: "#6fb98a",
    path:
      "C 253.8 405.3 245.4 407 236.8 407.9 C 228.1 408.7 219.2 408.5 210.6 408.5 C 201.9 408.4 193.5 408.1 185.1 407.6 C 176.6 407 164 405.5 159.8 405.1",
  },
];

// ── גיאומטריה ────────────────────────────────────────────────────────────────

const CURVE_SAMPLES = 80;

function measure(from, segment) {
  let cursor = from;
  let length = 0;
  for (const [, command, args] of segment.matchAll(/([LC])([^LC]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);
    if (command === "L") {
      const end = { x: n[0], y: n[1] };
      length += Math.hypot(end.x - cursor.x, end.y - cursor.y);
      cursor = end;
    } else {
      const [x1, y1, x2, y2, x, y] = n;
      let prev = cursor;
      for (let i = 1; i <= CURVE_SAMPLES; i++) {
        const u = i / CURVE_SAMPLES;
        const v = 1 - u;
        const point = {
          x: v ** 3 * cursor.x + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u ** 3 * x,
          y: v ** 3 * cursor.y + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u ** 3 * y,
        };
        length += Math.hypot(point.x - prev.x, point.y - prev.y);
        prev = point;
      }
      cursor = { x, y };
    }
  }
  return { length, end: cursor };
}

let cursor = ORIGIN;
let total = 0;
let d = `M ${ORIGIN.x} ${ORIGIN.y}`;
const stops = STEPS.map((step) => {
  if (step.path) {
    const { length, end } = measure(cursor, step.path);
    total += length;
    cursor = end;
    d += ` ${step.path}`;
  }
  return { ...step, ...cursor, distance: total };
}).map((stop) => ({ ...stop, t: stop.distance / total }));

/** עד לאן הקו מגיע כשהשלב האחרון שהושלם הוא reached */
function progressOf(reached) {
  const next = stops[reached + 1];
  if (!next) return 1;
  if (next.kind === "task") return next.t;
  const here = stops[reached].t;
  return here + Math.min(LEAD, (next.t - here) / 2);
}

/** העצירה שסביבה ההילה פועמת: השלב הבא, או האחרון כשהמסלול הושלם */
const nowOf = (reached) => Math.min(reached + 1, stops.length - 1);

// ── תזמון ────────────────────────────────────────────────────────────────────

/** הערך של עקומת הקצב ברגע u (בין 0 ל-1) */
function ease(u) {
  const [x1, y1, x2, y2] = EASING;
  const bez = (a, b, s) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (bez(x1, x2, mid) < u) lo = mid;
    else hi = mid;
  }
  return bez(y1, y2, (lo + hi) / 2);
}

/** אחרי כמה שניות הקו, בדרכו אל progress, מגיע לנקודה t */
function arrival(t, progress) {
  if (t <= 0) return 0;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) * progress < t) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) * MOVE_SECONDS;
}

// ── ציור ─────────────────────────────────────────────────────────────────────

const require = createRequire(import.meta.url);
const iconsDir = join(
  dirname(require.resolve("lucide-vue-next/package.json")),
  "dist/esm/icons",
);

/** הצורות של אייקון של lucide, כ-SVG, בתוך תיבה של 24 על 24 */
function iconShapes(name) {
  const source = readFileSync(join(iconsDir, `${name}.js`), "utf8");
  const nodes = new Function(
    `return ${source.match(/createLucideIcon\("[^"]+", (\[[\s\S]*?\])\);/)[1]}`,
  )();
  return nodes
    .map(([tag, attrs]) => {
      const { key, ...rest } = attrs;
      const text = Object.entries(rest).map(([k, v]) => `${k}="${v}"`).join(" ");
      return `<${tag} ${text}/>`;
    })
    .join("");
}

const icon = (name, x, y, size, strokeWidth) =>
  `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})" fill="none" stroke="currentColor" stroke-width="${(strokeWidth * 24) / size}" stroke-linecap="round" stroke-linejoin="round">${iconShapes(name)}</g>`;

const r2 = (n) => Math.round(n * 100) / 100;

/**
 * ההילה שסביב עצירה. היא פועמת (מבלי הילה בכלל עד הילה מלאה) רק בעצירה אחת:
 * השלב הבא. אם הוא משימה, הקו כבר מגיע אליו וזה המקום שבו המועמד/ת נמצא/ת;
 * אם הוא אבן דרך, הקו נעצר בדרך אליה. כשהמסלול הושלם, ההילה סביב פתיחת השנה.
 * ההילה בצבע של העצירה כפי שהיא מוצגת: אפורה כל עוד העצירה אפורה, ובצבע של
 * פתיחת השנה כשהמסלול הושלם.
 */
const halo = (stop, i) =>
  `<circle class="halo h${i}" cx="${r2(stop.x)}" cy="${r2(stop.y)}" r="${RADIUS[stop.kind] + HALO_SIZE[stop.kind]}"/>`;

function milestone(stop, i) {
  const look = (color) =>
    `<circle cx="${r2(stop.x)}" cy="${r2(stop.y)}" r="${RADIUS.milestone - 3}" fill="#fff" stroke="${color}" stroke-width="6"/>` +
    `<g color="${color}">${icon(stop.icon, stop.x, stop.y, 22, 1.75)}</g>`;
  return `${halo(stop, i)}<g>${look(COLORS.idle)}</g><g class="done s${i}">${look(stop.color)}</g>`;
}

function task(stop, i) {
  const ring = (color) =>
    `<circle cx="${r2(stop.x)}" cy="${r2(stop.y)}" r="${RADIUS.task - 1.5}" fill="#fff" stroke="${color}" stroke-width="3"/>`;
  return (
    halo(stop, i) +
    `<g>${ring(COLORS.idle)}<circle cx="${r2(stop.x)}" cy="${r2(stop.y)}" r="3.5" fill="${COLORS.idle}"/></g>` +
    `<g class="done s${i}" color="${COLORS.check}">${ring(COLORS.check)}${icon("check", stop.x, stop.y, 12, 2.2)}</g>`
  );
}

function label(stop) {
  const isMilestone = stop.kind === "milestone";
  const size = isMilestone ? 13 : 11;
  const y = stop.y + RADIUS[stop.kind] + LABEL_GAP + size;
  return `<text x="${r2(stop.x)}" y="${r2(y)}" font-size="${size}" font-weight="${isMilestone ? 700 : 400}" fill="${isMilestone ? COLORS.label : COLORS.labelTask}">${stop.label}</text>`;
}

// ── גופן ─────────────────────────────────────────────────────────────────────

/**
 * קובץ SVG שמוצג ב-img לא יכול לטעון גופנים מהאתר, ולכן גופן המערכת
 * (Noto Sans Hebrew, אותיות עברית בלבד) מוטמע בתוך הקובץ, במשקל רגיל ומודגש.
 */
const here = dirname(fileURLToPath(import.meta.url));
const fontFace = (weight) => {
  const file = join(here, `fonts/noto-sans-hebrew-hebrew-${weight}-normal.woff2`);
  const data = readFileSync(file).toString("base64");
  return `@font-face{font-family:"Journey Hebrew";font-weight:${weight};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
};

// ── מצב לכל מספר שלב ─────────────────────────────────────────────────────────

const target = (n) => `[id="${n}"]:target ~ #journey`;

const states = stops
  .map((_, reached) => {
    const progress = progressOf(reached);
    const rules = [
      `@keyframes draw${reached}{to{stroke-dashoffset:${r2(1 - progress)}}}`,
      `${target(reached)} .walked{animation-name:draw${reached}}`,
    ];
    for (let i = 1; i <= reached; i++) {
      const delay = arrival(stops[i].t, progress);
      rules.push(
        `${target(reached)} .s${i}{animation:fill ${FILL_SECONDS}s ${r2(delay)}s ease-out forwards}`,
      );
    }
    // ההילה מתחילה לפעום כשהקו מסיים לנוע
    const settled = MOVE_SECONDS + (reached === nowOf(reached) ? FILL_SECONDS : 0);
    rules.push(
      `${target(reached)} .h${nowOf(reached)}{animation:pulse ${PULSE_SECONDS}s ${r2(settled)}s ease-in-out infinite alternate}`,
    );
    return rules.join("\n");
  })
  .join("\n");

const style = `
${fontFace(400)}
${fontFace(700)}
text{font-family:"Journey Hebrew","Noto Sans Hebrew",Arial,sans-serif;text-anchor:middle;direction:rtl}
.track,.walked{fill:none;stroke-width:6;stroke-linecap:round}
.track{stroke:${COLORS.track}}
.walked{stroke:${COLORS.walked};stroke-dasharray:1;stroke-dashoffset:1;animation:draw0 ${MOVE_SECONDS}s cubic-bezier(${EASING.join(",")}) forwards}
.done{opacity:0}
.done.s0{opacity:1}
@keyframes fill{to{opacity:1}}
.halo{fill:${COLORS.idle};opacity:0;transform:scale(.78);transform-box:fill-box;transform-origin:center}
@keyframes pulse{to{opacity:.3;transform:scale(1)}}
${target(stops.length - 1)} .h${stops.length - 1}{fill:${stops[stops.length - 1].color}}
${states}
@media (prefers-reduced-motion:reduce){.walked,.done{animation-duration:1ms!important;animation-delay:0s!important}${stops.map((_, n) => `${target(n)} .h${nowOf(n)}`).join(",")}{animation:none;opacity:.3;transform:none}}
`.trim();

const anchors = stops.map((_, n) => `<g id="${n}"/>`).join("");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<!-- נוצר על ידי build.mjs. לא עורכים ידנית. -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX.width} ${VIEWBOX.height}" role="img">
<title>מסלול הקבלה</title>
<style>
${style}
</style>
${anchors}
<g id="journey">
<path class="track" d="${d}"/>
<path class="walked" d="${d}" pathLength="1"/>
${stops.map((stop, i) => (stop.kind === "milestone" ? milestone(stop, i) : task(stop, i))).join("\n")}
${stops.map(label).join("\n")}
</g>
</svg>
`;

const out = join(here, "admissions-journey.svg");
writeFileSync(out, svg);
console.log(`${out}: ${(svg.length / 1024).toFixed(1)} KB, ${stops.length} states`);
