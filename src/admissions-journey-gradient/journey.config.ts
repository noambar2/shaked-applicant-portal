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
  /**
   * קטע המסלול מהשלב הקודם עד לשלב הזה, בקואורדינטות של JOURNEY_VIEWBOX.
   * פקודות SVG מוחלטות מסוג L ו-C בלבד. הנקודה האחרונה היא מיקום העצירה.
   * לשלב הראשון אין קטע.
   */
  path?: string;
}

/** מערכת הקואורדינטות של המסלול. הקומפוננטה מתכווננת לרוחב העוטף. */
export const JOURNEY_VIEWBOX = { width: 340, height: 456 };

/** רדיוס של כל סוג עצירה, ביחידות של JOURNEY_VIEWBOX */
export const JOURNEY_NODE_RADIUS: Record<JourneyStepKind, number> = {
  milestone: 20,
  task: 8,
};

/**
 * המסלול הוא נחש רגיל: חמש שורות במרווח 90, ופניות של חצי עיגול ברדיוס 45.
 * העצירות יושבות על שני טורים קבועים (x=115 ו-x=225).
 */

/**
 * צבעי המסלול מההתחלה (למעלה) עד פתיחת השנה (למטה). הקו נצבע בגרדיאנט שעובר
 * ביניהם, וכל עצירה מקבלת את הצבע של הקו בנקודה שבה היא יושבת.
 */
export const JOURNEY_COLORS = [
  "#f7934c",
  "#ea5a8c",
  "#8b6cf0",
  "#2e9bea",
  "#2fb170",
];

/** מיקום העצירה הראשונה */
export const JOURNEY_ORIGIN = { x: 225, y: 40 };

/** חצי עיגול בצד שמאל, מהשורה שב-y עד השורה שמתחתיה */
const turnLeft = (y: number) =>
  `L 70 ${y} C 45.1 ${y} 25 ${y + 20.1} 25 ${y + 45} C 25 ${y + 69.9} 45.1 ${y + 90} 70 ${y + 90}`;

/** חצי עיגול בצד ימין */
const turnRight = (y: number) =>
  `L 270 ${y} C 294.9 ${y} 315 ${y + 20.1} 315 ${y + 45} C 315 ${y + 69.9} 294.9 ${y + 90} 270 ${y + 90}`;

/**
 * השלבים, לפי הסדר במסלול. זו הרשימה היחידה: המזהים שהשרת מחזיר נגזרים ממנה,
 * כך שהוספת שלב היא שינוי במקום אחד.
 */
const STEPS = [
  { id: "start", label: "התחלה", kind: "milestone", icon: "flag" },
  {
    id: "prep-module",
    label: "לומדת הכנה",
    kind: "task",
    path: `${turnLeft(40)} L 115 130`,
  },
  {
    id: "application-day",
    label: "יום ההרשמה",
    kind: "milestone",
    icon: "scroll",
    path: "L 225 130",
  },
  {
    id: "selection-day",
    label: "יום ההערכה",
    kind: "task",
    path: `${turnRight(130)} L 225 220`,
  },
  {
    id: "preferences",
    label: "שאלון העדפות",
    kind: "task",
    path: "L 115 220",
  },
  {
    id: "interviews",
    label: "ראיונות",
    kind: "milestone",
    icon: "clipboard",
    path: `${turnLeft(220)} L 115 310`,
  },
  {
    id: "offer",
    label: "הודעת קבלה",
    kind: "milestone",
    icon: "puzzle",
    path: "L 225 310",
  },
  {
    id: "enrolment",
    label: "רישום לקורסים",
    kind: "task",
    path: `${turnRight(310)} L 225 400`,
  },
  {
    id: "start-of-studies",
    label: "פתיחת השנה",
    kind: "milestone",
    icon: "award",
    path: "L 115 400",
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
