/**
 * התנועה של המסלול: בטעינה ובכל שינוי מצב, ההתקדמות נעה בהדרגה אל המצב החדש,
 * ועצירה מתמלאת ברגע שהקו מגיע אליה.
 * התנועה מחושבת כאן (ולא ב-CSS) כדי שהקו, הדמות והעצירות יזוזו מאותו מקור.
 */
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import type { JourneyView } from "./journey";

/** משך התנועה */
export const JOURNEY_MOVE_MS = 1800;

/** לאט, מהר, לאט */
const easeInOut = (u: number) =>
  u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

/** מה שמוצג בכל רגע של התנועה */
interface JourneyMotionFrame {
  /** סוף הקו לאורך המסלול, בין 0 ל-1 */
  progress: number;
  /** המיקום לאורך המסלול של השלב האחרון שהושלם */
  reach: number;
  /** כמה שלבים הושלמו (שבר, באמצע התנועה) */
  done: number;
}

const START: JourneyMotionFrame = { progress: 0, reach: 0, done: 0 };
/** מרווח קטן, כדי שעצירה שהקו נעצר בדיוק עליה תיחשב כמי שהגיעו אליה */
const TOLERANCE = 0.002;

const lerp = (a: number, b: number, e: number) => a + (b - a) * e;

const frameOf = (view: JourneyView): JourneyMotionFrame => ({
  progress: view.trackProgress,
  reach: view.steps[view.doneCount].t,
  done: view.doneCount,
});

export function useJourneyMotion(journey: () => JourneyView) {
  /** המצב שמוצג כרגע, באמצע התנועה או בסופה */
  const shown = ref({ ...START });
  /** עד איזו נקודה במסלול עצירות יכולות להיות מלאות */
  const fillLimit = ref(0);
  /**
   * המצב האחרון שהתנועה הגיעה אליו. הכותרת וההדגשה של השלב הבא נשענות עליו,
   * כדי שיתחלפו כשהקו מגיע ולא לפניו. בטעינה זה כבר המצב הנוכחי.
   */
  const settled = shallowRef(journey());
  let frame = 0;

  function moveTo(view: JourneyView) {
    cancelAnimationFrame(frame);
    const from = { ...shown.value };
    const to = frameOf(view);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.value = to;
      fillLimit.value = to.reach;
      settled.value = view;
      return;
    }

    // בתנועה אחורה עצירה נשארת מלאה עד שהקו נסוג ממנה
    fillLimit.value = Math.max(from.reach, to.reach);
    const startedAt = performance.now();

    const tick = (now: number) => {
      const u = Math.min((now - startedAt) / JOURNEY_MOVE_MS, 1);
      const e = easeInOut(u);
      shown.value = {
        progress: lerp(from.progress, to.progress, e),
        reach: lerp(from.reach, to.reach, e),
        done: lerp(from.done, to.done, e),
      };
      if (u < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        fillLimit.value = to.reach;
        settled.value = view;
      }
    };
    frame = requestAnimationFrame(tick);
  }

  // לפני הטעינה הכול באפס, ולכן בכל טעינה המסלול מתמלא מההתחלה
  onMounted(() => {
    moveTo(journey());
    watch(journey, moveTo);
  });
  onBeforeUnmount(() => cancelAnimationFrame(frame));

  /** האם הקו כבר הגיע לעצירה שנמצאת ב-t, והיא אחת מהעצירות שהושלמו */
  const isFilled = (t: number) =>
    t <= fillLimit.value + TOLERANCE && shown.value.progress >= t - TOLERANCE;

  return { shown, settled, isFilled };
}
