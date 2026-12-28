<script setup lang="ts">
/**
 * מסלול הקבלה: שורת סיכום, פס התקדמות ומפת המסלול.
 * מקבל רק את השלב האחרון שהושלם. כל השאר נגזר ממנו ב-resolveJourney.
 */
import { computed } from "vue";
import { resolveJourney } from "./journey";
import type { JourneyStepId } from "./journey.config";
import { JOURNEY_TEXTS } from "./journey.texts";
import { useJourneyMotion } from "./useJourneyMotion";
import JourneyMap from "./components/JourneyMap.vue";
import JourneyProgressBar from "./components/JourneyProgressBar.vue";

const props = defineProps<{
  /** השלב האחרון שהמועמד/ת השלים/ה. "start" לפני שהושלם משהו. */
  reachedStep: JourneyStepId;
}>();

/** המצב לפי הנתון שהתקבל */
const journey = computed(() => resolveJourney(props.reachedStep));

/**
 * התנועה אל המצב הזה. shown הוא מה שמצויר כרגע, ו-settled הוא המצב האחרון
 * שהתנועה הגיעה אליו: ממנו נלקחות הכותרת וההדגשות, כדי שיתחלפו כשהקו מגיע.
 */
const { shown, settled, isFilled } = useJourneyMotion(() => journey.value);

/** עצירה מתמלאת רק כשהקו מגיע אליה */
const steps = computed(() =>
  settled.value.steps.map((step) => ({ ...step, filled: isFilled(step.t) })),
);

/** כמה שלבים כבר התמלאו במפה. עצירת ההתחלה לא נספרת. */
const filledCount = computed(
  () => steps.value.filter((step) => step.filled).length - 1,
);

/** הקו הגיע לעצירה האחרונה */
const reachedEnd = computed(() => steps.value[steps.value.length - 1].filled);

const eyebrow = computed(() =>
  settled.value.nextMilestone
    ? JOURNEY_TEXTS.nextEyebrow
    : JOURNEY_TEXTS.completeEyebrow,
);
const title = computed(
  () => settled.value.nextMilestone?.label ?? JOURNEY_TEXTS.completeTitle,
);
</script>

<template>
  <section
    class="journey"
    dir="rtl"
    :aria-label="JOURNEY_TEXTS.sectionLabel"
    :style="{ '--journey-now': settled.nowColor }"
  >
    <header class="journey__summary">
      <div>
        <p class="journey__eyebrow">{{ eyebrow }}</p>
        <p class="journey__title">{{ title }}</p>
      </div>
      <p class="journey__count">
        <strong>{{ settled.doneCount }}</strong>/{{ settled.totalCount }}
        {{ JOURNEY_TEXTS.countUnit }}
      </p>
    </header>

    <JourneyProgressBar
      :done="journey.doneCount"
      :filled="filledCount"
      :total="journey.totalCount"
    />

    <JourneyMap :steps="steps" :progress="shown.progress" :complete="reachedEnd" />
  </section>
</template>

<style scoped>
/* כל הצבעים כמשתנים, כדי שהאתר יוכל לדרוס אותם מבחוץ */
.journey {
  /* --journey-now מגיע מהקומפוננטה: הצבע של השלב שבדרך אליו */
  /* פס ההתקדמות העליון: תכלת אחיד */
  --journey-bar: #7ba3e0;
  --journey-track: #e3e8ec;
  --journey-idle: #aab4bc;
  --journey-ink: #171c23;
  --journey-muted: rgba(23, 28, 35, 0.62);
  --journey-faint: rgba(23, 28, 35, 0.45);
  --journey-surface: #fff;

  background: var(--journey-surface);
  border-radius: 16px;
  padding: 20px 16px 24px;
  color: var(--journey-ink);
  font-family: "Noto Sans Hebrew", sans-serif;
}

.journey__summary {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.journey__summary p {
  margin: 0;
}

.journey__eyebrow {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--journey-now);
  transition: color 0.4s ease;
}

.journey__title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.journey__count {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(23, 28, 35, 0.06);
  color: var(--journey-muted);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.journey__count strong {
  font-weight: 700;
  color: var(--journey-ink);
}
</style>
