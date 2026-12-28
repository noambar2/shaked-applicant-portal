/**
 * כל המלל שהקומפוננטה מציגה או מקריאה, במקום אחד.
 * שמות השלבים עצמם נמצאים ב-journey.config.ts.
 * כדי לחבר לתרגום של האתר, מחליפים את הערכים כאן.
 */
import type { JourneyStepStatus } from "./journey";

export const JOURNEY_TEXTS = {
  /** שם האזור, לקורא מסך */
  sectionLabel: "מסלול הקבלה",
  /** לפני שם אבן הדרך הבאה */
  nextPrefix: "השלב הבא",
  /** כשהמסלול הושלם */
  complete: "כל השלבים הושלמו",
  /** אחרי המונה, למשל "4/8 שלבים" */
  countUnit: "שלבים",
  /** פס ההתקדמות, לקורא מסך */
  progressLabel: "התקדמות במסלול הקבלה",
  progressValue: (done: number, total: number) =>
    `${done} מתוך ${total} שלבים`,
  /** מצב כל עצירה, לקורא מסך */
  status: {
    done: "הושלם",
    current: "השלב הנוכחי",
    upcoming: "טרם התחיל",
  } satisfies Record<JourneyStepStatus, string>,
};
