/**
 * הלוגיקה של המסלול: מקבלת את השלב האחרון שהושלם ומחזירה את כל מה
 * שהתצוגה צריכה. פונקציה טהורה, בלי Vue ובלי DOM.
 */
import { JOURNEY_TRACK, type JourneyStop } from "./geometry";
import { JOURNEY_LEAD, type JourneyStepId } from "./journey.config";

export type JourneyStepStatus = "done" | "current" | "upcoming";

export interface JourneyStepView extends JourneyStop {
  status: JourneyStepStatus;
}

/** שלב כפי שהוא מוצג כרגע, כולל מצב התנועה */
export interface JourneyStepDisplay extends JourneyStepView {
  /** הקו כבר הגיע לעצירה, והיא מוצגת כמי שהושלמה */
  filled: boolean;
}

export interface JourneyView {
  steps: JourneyStepView[];
  /** עד לאן הקו הכחול מגיע לאורך המסלול, בין 0 ל-1 */
  trackProgress: number;
  /** כמה שלבים הושלמו (עצירת ההתחלה לא נספרת) */
  doneCount: number;
  totalCount: number;
  /** אבן הדרך הבאה, או null כשהמסלול הושלם */
  nextMilestone: JourneyStepView | null;
  isComplete: boolean;
}

/**
 * @param reachedStepId השלב האחרון שהמועמד/ת השלים/ה. "start" לפני שהושלם משהו.
 *   מזהה לא מוכר מתנהג כמו "start", ומדווח ב-console.
 */
export function resolveJourney(reachedStepId: JourneyStepId): JourneyView {
  const { stops } = JOURNEY_TRACK;
  const index = stops.findIndex((stop) => stop.id === reachedStepId);
  if (index === -1) {
    console.warn(
      `[admissions-journey] unknown step id "${reachedStepId}", showing the start of the journey`,
    );
  }
  const reached = Math.max(0, index);
  const isComplete = reached === stops.length - 1;

  const steps: JourneyStepView[] = stops.map((stop, i) => ({
    ...stop,
    status: i <= reached ? "done" : i === reached + 1 ? "current" : "upcoming",
  }));

  return {
    steps,
    trackProgress: trackProgress(stops, reached),
    doneCount: reached,
    totalCount: stops.length - 1,
    nextMilestone:
      steps.find((s, i) => i > reached && s.kind === "milestone") ?? null,
    isComplete,
  };
}

function trackProgress(stops: JourneyStop[], reached: number) {
  const next = stops[reached + 1];
  if (!next) return 1;
  // משימה אפשר לבצע כבר עכשיו, ולכן הקו מגיע עד אליה
  if (next.kind === "task") return next.t;
  // אבן דרך עוד לא הגיעה: הקו מתקדם מעט אחרי השלב האחרון שהושלם
  const here = stops[reached].t;
  return here + Math.min(JOURNEY_LEAD, (next.t - here) / 2);
}
