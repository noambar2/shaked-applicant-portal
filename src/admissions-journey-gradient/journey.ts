/**
 * הלוגיקה של המסלול: מקבלת את השלב האחרון שהושלם ומחזירה את כל מה
 * שהתצוגה צריכה. פונקציה טהורה, בלי Vue ובלי DOM.
 */
import { JOURNEY_TRACK, type JourneyStop } from "./geometry";
import type { JourneyStepId } from "./journey.config";

export type JourneyStepStatus = "done" | "current" | "upcoming";

export interface JourneyStepView extends JourneyStop {
  status: JourneyStepStatus;
  /** אבן הדרך הבאה: העצירה שמודגשת במפה ומופיעה בכותרת */
  isNextMilestone: boolean;
}

/** שלב כפי שהוא מוצג כרגע, כולל מצב התנועה */
export interface JourneyStepDisplay extends JourneyStepView {
  /** הקו כבר הגיע לעצירה, והיא מוצגת כמי שהושלמה */
  filled: boolean;
}

export interface JourneyView {
  steps: JourneyStepView[];
  /** איפה המועמד/ת נמצא/ת לאורך המסלול, בין 0 ל-1: סוף הקו הכחול ומיקום הדמות */
  trackProgress: number;
  /** כמה שלבים הושלמו (עצירת ההתחלה לא נספרת) */
  doneCount: number;
  totalCount: number;
  /** אבן הדרך הבאה, או null כשהמסלול הושלם */
  nextMilestone: JourneyStepView | null;
  isComplete: boolean;
  /** הצבע של "עכשיו": של השלב שהמועמד/ת בדרך אליו, או של העצירה האחרונה בסיום */
  nowColor: string;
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

  const nextMilestoneIndex = stops.findIndex(
    (stop, i) => i > reached && stop.kind === "milestone",
  );

  const steps: JourneyStepView[] = stops.map((stop, i) => ({
    ...stop,
    status: i <= reached ? "done" : i === reached + 1 ? "current" : "upcoming",
    isNextMilestone: i === nextMilestoneIndex,
  }));

  return {
    steps,
    trackProgress: trackProgress(stops, reached),
    doneCount: reached,
    totalCount: stops.length - 1,
    nextMilestone: steps[nextMilestoneIndex] ?? null,
    isComplete,
    nowColor: (steps[reached + 1] ?? steps[reached]).color,
  };
}

function trackProgress(stops: JourneyStop[], reached: number) {
  const next = stops[reached + 1];
  if (!next) return 1;
  // משימה אפשר לבצע כבר עכשיו, ולכן הקו מגיע עד אליה
  if (next.kind === "task") return next.t;
  // אבן דרך עוד לא הגיעה: בדרך אליה, באמצע הקטע
  return (stops[reached].t + next.t) / 2;
}
