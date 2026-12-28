/**
 * כל המלל שהקומפוננטה מציגה או מקריאה, במקום אחד.
 * שמות השלבים עצמם נמצאים ב-journey.config.ts.
 * כדי לחבר לתרגום של האתר, מחליפים את הערכים כאן.
 */
import type { JourneyStepStatus } from "./journey";

export const JOURNEY_TEXTS = {
  /** שם האזור, לקורא מסך */
  sectionLabel: "מסלול הקבלה",
  /** מעל שם אבן הדרך הבאה */
  nextEyebrow: "השלב הבא",
  /** כשהמסלול הושלם: השורה הקטנה והכותרת */
  completeEyebrow: "המסלול הושלם",
  completeTitle: "שנת הלימודים נפתחה",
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
