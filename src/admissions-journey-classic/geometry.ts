/**
 * גיאומטריה של המסלול: הופך את קטעי ה-path שבקונפיג ל-path אחד,
 * ומחשב לכל עצירה את המיקום שלה ואת המרחק שלה לאורך המסלול.
 * מחושב פעם אחת בטעינת המודול, בלי DOM (עובד גם ב-SSR ובבדיקות).
 */
import {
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
}

/** כמה דגימות לכל עקומה בחישוב האורך */
const CURVE_SAMPLES = 48;

function cubicAt(p0: number, p1: number, p2: number, p3: number, u: number) {
  const v = 1 - u;
  return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
}

/** אורך ונקודת סיום של קטע שמורכב מפקודות L ו-C מוחלטות */
export function measureSegment(from: Point, segment: string) {
  let cursor = from;
  let length = 0;

  for (const [, command, args] of segment.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);

    if (command === "L" && n.length === 2) {
      const end = { x: n[0], y: n[1] };
      length += Math.hypot(end.x - cursor.x, end.y - cursor.y);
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
        prev = point;
      }
      cursor = { x: n[4], y: n[5] };
    } else {
      throw new Error(
        `מסלול הקבלה: קטע לא נתמך "${command}${args}". מותר רק L x y ו-C x1 y1 x2 y2 x y.`,
      );
    }
  }

  return { length, end: cursor };
}

export function buildTrack(steps: readonly JourneyStepConfig[], origin: Point) {
  let cursor = origin;
  let total = 0;
  let d = `M ${origin.x} ${origin.y}`;

  const measured = steps.map((step) => {
    if (step.path) {
      const { length, end } = measureSegment(cursor, step.path);
      total += length;
      cursor = end;
      d += ` ${step.path}`;
    }
    return { step, point: cursor, distance: total };
  });

  const stops: JourneyStop[] = measured.map(({ step, point, distance }) => ({
    ...step,
    ...point,
    t: total ? distance / total : 0,
  }));

  return { d, stops };
}

/** ה-path המלא והעצירות של מסלול הקבלה */
export const JOURNEY_TRACK = buildTrack(JOURNEY_STEPS, JOURNEY_ORIGIN);
