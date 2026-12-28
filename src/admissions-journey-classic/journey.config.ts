/**
 * הגדרת מסלול הקבלה: השלבים, הסדר שלהם וצורת המסלול.
 * זה הקובץ היחיד שמשנים כדי להוסיף שלב, לשנות מלל או לעדכן את העיצוב.
 * TS נקי, בלי Vue.
 */

/** אבן דרך (עיגול גדול עם אייקון) או משימה שהמועמד/ת ממלא/ת בעצמו/ה (נקודה קטנה) */
export type JourneyStepKind = "milestone" | "task";

export type JourneyIconName =
  | "flag"
  | "scroll"
  | "clipboard"
  | "puzzle"
  | "award";

/** הגדרת שלב, כפי שהיא נכתבת ברשימה שבהמשך הקובץ */
interface JourneyStepDefinition {
  id: string;
  label: string;
  kind: JourneyStepKind;
  /** אבני דרך בלבד */
  icon?: JourneyIconName;
  /** צבע אבן הדרך אחרי שהושלמה */
  color?: string;
  /**
   * קטע המסלול מהשלב הקודם עד לשלב הזה, בקואורדינטות של JOURNEY_VIEWBOX.
   * פקודות SVG מוחלטות מסוג L ו-C בלבד. הנקודה האחרונה היא מיקום העצירה.
   * לשלב הראשון אין קטע.
   */
  path?: string;
}

/** מערכת הקואורדינטות של המסלול. הקומפוננטה מתכווננת לרוחב העוטף. */
export const JOURNEY_VIEWBOX = { width: 340, height: 470 };

/** רדיוס חיצוני של כל סוג עצירה, ביחידות של JOURNEY_VIEWBOX */
export const JOURNEY_NODE_RADIUS: Record<JourneyStepKind, number> = {
  milestone: 27,
  task: 12,
};

/** מיקום העצירה הראשונה */
export const JOURNEY_ORIGIN = { x: 190, y: 45 };

/**
 * השלבים, לפי הסדר במסלול. זו הרשימה היחידה: המזהים שהשרת מחזיר נגזרים ממנה,
 * כך שהוספת שלב היא שינוי במקום אחד.
 */
const STEPS = [
  {
    id: "start",
    label: "התחלה",
    kind: "milestone",
    icon: "flag",
    color: "#f0a26b",
  },
  {
    id: "prep-module",
    label: "לומדת הכנה",
    kind: "task",
    path: "C 172 30 150 28 128 28 C 80 28 50 50 50 84 C 50 112 62 135 88 135",
  },
  {
    id: "application-day",
    label: "יום ההרשמה",
    kind: "milestone",
    icon: "scroll",
    color: "#d96f7b",
    path: "L 200 135",
  },
  {
    id: "selection-day",
    label: "יום ההערכה",
    kind: "task",
    path: "C 245 135 292 150 292 186 C 292 212 278 228 250 228",
  },
  {
    id: "preferences",
    label: "שאלון העדפות",
    kind: "task",
    path: "L 140 228",
  },
  {
    id: "interviews",
    label: "ראיונות",
    kind: "milestone",
    icon: "clipboard",
    color: "#8f7fd1",
    path: "L 78 228 C 40 228 22 248 22 272 C 22 286 26 297 34 305",
  },
  {
    id: "offer",
    label: "הודעת קבלה",
    kind: "milestone",
    icon: "puzzle",
    color: "#3fa9a5",
    path: "C 46 317 70 320 100 320 L 192 320",
  },
  {
    id: "enrolment",
    label: "רישום לקורסים",
    kind: "task",
    path: "L 276 320 C 306 320 322 340 322 368 C 322 396 304 415 264 415",
  },
  {
    id: "start-of-studies",
    label: "פתיחת השנה",
    kind: "milestone",
    icon: "award",
    color: "#69c600",
    path: "L 160 415",
  },
] as const satisfies readonly JourneyStepDefinition[];

/** המזהים שהשרת מחזיר */
export type JourneyStepId = (typeof STEPS)[number]["id"];

export interface JourneyStepConfig extends JourneyStepDefinition {
  id: JourneyStepId;
}

export const JOURNEY_STEPS: readonly JourneyStepConfig[] = STEPS;

/** המזהים לפי סדר השלבים במסלול */
export const JOURNEY_STEP_IDS: readonly JourneyStepId[] = STEPS.map(
  (step) => step.id,
);

/**
 * עד לאן הקו הכחול ממשיך אחרי השלב האחרון שהושלם, כשהשלב הבא הוא אבן דרך.
 * (כשהשלב הבא הוא משימה, הקו מגיע עד אליה, כי אפשר כבר לבצע אותה.)
 * הערך הוא חלק מאורך המסלול כולו.
 */
export const JOURNEY_LEAD = 0.045;
