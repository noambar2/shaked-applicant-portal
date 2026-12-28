/**
 * גיאומטריה של המסלול: הופך את קטעי ה-path שבקונפיג ל-path אחד,
 * ומחשב לכל עצירה את המיקום שלה ואת המרחק שלה לאורך המסלול.
 * מחושב פעם אחת בטעינת המודול, בלי DOM (עובד גם ב-SSR ובבדיקות).
 */
import {
  JOURNEY_COLORS,
  JOURNEY_ORIGIN,
  JOURNEY_STEPS,
  type JourneyStepConfig,
} from "./journey.config";

export interface Point {
  x: number;
  y: number;
}

export interface JourneyStop extends JourneyStepConfig, Point {
  /** המרחק של העצירה לאורך המסלול, בין 0 (התחלה) ל-1 (סוף) */
  t: number;
  /** צבע הקו בנקודה שבה העצירה יושבת */
  color: string;
}

/** כמה דגימות לכל עקומה בחישוב האורך */
const CURVE_SAMPLES = 48;

function cubicAt(p0: number, p1: number, p2: number, p3: number, u: number) {
  const v = 1 - u;
  return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
}

/**
 * אורך, נקודת סיום ונקודות הביניים של קטע שמורכב מפקודות L ו-C מוחלטות.
 * העקומות נדגמות לקו שבור, וממנו מחושבים גם האורך וגם מיקום הדמות.
 */
export function measureSegment(from: Point, segment: string) {
  let cursor = from;
  let length = 0;
  const points: Point[] = [];

  for (const [, command, args] of segment.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);

    if (command === "L" && n.length === 2) {
      const end = { x: n[0], y: n[1] };
      length += Math.hypot(end.x - cursor.x, end.y - cursor.y);
      points.push(end);
      cursor = end;
    } else if (command === "C" && n.length === 6) {
      let prev = cursor;
      for (let i = 1; i <= CURVE_SAMPLES; i++) {
        const u = i / CURVE_SAMPLES;
        const point = {
          x: cubicAt(cursor.x, n[0], n[2], n[4], u),
          y: cubicAt(cursor.y, n[1], n[3], n[5], u),
        };
        length += Math.hypot(point.x - prev.x, point.y - prev.y);
        points.push(point);
        prev = point;
      }
      cursor = { x: n[4], y: n[5] };
    } else {
      throw new Error(
        `מסלול הקבלה: קטע לא נתמך "${command}${args}". מותר רק L x y ו-C x1 y1 x2 y2 x y.`,
      );
    }
  }

  return { length, end: cursor, points };
}

/** הצבע בנקודה ratio (בין 0 ל-1) לאורך רשימת צבעים במרווחים שווים */
export function mixColors(colors: string[], ratio: number) {
  const position = Math.min(Math.max(ratio, 0), 1) * (colors.length - 1);
  const i = Math.min(Math.floor(position), colors.length - 2);
  const weight = position - i;
  const channel = (hex: string, n: number) =>
    parseInt(hex.slice(1 + n * 2, 3 + n * 2), 16);
  const mixed = [0, 1, 2].map((n) =>
    Math.round(
      channel(colors[i], n) * (1 - weight) + channel(colors[i + 1], n) * weight,
    ),
  );
  return `rgb(${mixed.join(" ")})`;
}

export function buildTrack(
  steps: readonly JourneyStepConfig[],
  origin: Point,
  colors: string[],
) {
  let cursor = origin;
  let total = 0;
  let d = `M ${origin.x} ${origin.y}`;
  /** המסלול כקו שבור, עם המרחק המצטבר עד כל נקודה */
  const polyline = [{ ...origin, distance: 0 }];

  const measured = steps.map((step) => {
    if (step.path) {
      const { length, end, points } = measureSegment(cursor, step.path);
      for (const point of points) {
        const last = polyline[polyline.length - 1];
        const distance =
          last.distance + Math.hypot(point.x - last.x, point.y - last.y);
        polyline.push({ ...point, distance });
      }
      total += length;
      cursor = end;
      d += ` ${step.path}`;
    }
    return { step, point: cursor, distance: total };
  });

  // הגרדיאנט אנכי: מהעצירה הראשונה (למעלה) עד האחרונה (למטה)
  const gradient = { from: origin.y, to: cursor.y, colors };
  const span = gradient.to - gradient.from;

  const stops: JourneyStop[] = measured.map(({ step, point, distance }) => ({
    ...step,
    ...point,
    t: total ? distance / total : 0,
    color: mixColors(colors, span ? (point.y - gradient.from) / span : 0),
  }));

  /** הנקודה שנמצאת ב-t (בין 0 ל-1) לאורך המסלול */
  function pointAt(t: number): Point {
    const distance = Math.min(Math.max(t, 0), 1) * total;
    const i = polyline.findIndex((point) => point.distance >= distance);
    if (i <= 0) return polyline[0];
    const a = polyline[i - 1];
    const b = polyline[i];
    const span = b.distance - a.distance;
    const weight = span ? (distance - a.distance) / span : 0;
    return { x: a.x + (b.x - a.x) * weight, y: a.y + (b.y - a.y) * weight };
  }

  return { d, stops, gradient, pointAt };
}

/** ה-path המלא והעצירות של מסלול הקבלה */
export const JOURNEY_TRACK = buildTrack(
  JOURNEY_STEPS,
  JOURNEY_ORIGIN,
  JOURNEY_COLORS,
);
