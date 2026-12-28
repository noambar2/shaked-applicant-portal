<script setup lang="ts">
/** פס ההתקדמות שמעל המפה: הדמות מתקדמת מימין לשמאל עד מדליית הסיום */
import { computed } from "vue";
import { Award, UserRound } from "lucide-vue-next";
import { JOURNEY_TEXTS } from "../journey.texts";

const props = defineProps<{
  done: number;
  total: number;
  /** ההתקדמות שמוצגת כרגע, באמצע התנועה או בסופה (יכולה להיות שבר) */
  shown: number;
}>();

/** הדמות לא מתחילה מהקצה ממש, כדי שיראו שהיא כבר על המסלול */
const START_OFFSET = 6;

const percent = computed(() => {
  const ratio = props.total ? props.shown / props.total : 0;
  return START_OFFSET + ratio * (100 - START_OFFSET);
});
</script>

<template>
  <div
    class="bar"
    role="progressbar"
    :aria-label="JOURNEY_TEXTS.progressLabel"
    :aria-valuenow="done"
    aria-valuemin="0"
    :aria-valuemax="total"
    :aria-valuetext="JOURNEY_TEXTS.progressValue(done, total)"
  >
    <div class="bar__track">
      <div class="bar__fill" :style="{ inlineSize: `${percent}%` }" />
      <span class="bar__marker" :style="{ insetInlineStart: `${percent}%` }">
        <UserRound :size="16" :stroke-width="2" />
      </span>
    </div>
    <span class="bar__goal" :class="{ 'bar__goal--reached': shown >= total }">
      <Award :size="14" :stroke-width="2" />
    </span>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  gap: 2px;
  block-size: 30px;
}

.bar__track {
  position: relative;
  flex: 1;
  block-size: 8px;
  /* מקום לחצי מהדמות בשני הקצוות, כדי שלא תכסה את המדליה בסיום */
  margin-inline: 14px;
  border-radius: 999px;
  background: var(--journey-track);
}

.bar__fill {
  block-size: 100%;
  border-radius: inherit;
  background: var(--journey-progress);
}

.bar__marker {
  position: absolute;
  inset-block-start: 50%;
  inline-size: 28px;
  block-size: 28px;
  margin-inline-start: -14px;
  translate: 0 -50%;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 2px solid var(--journey-progress);
  background: var(--journey-surface);
  color: var(--journey-progress);
}

.bar__goal {
  flex: none;
  inline-size: 24px;
  block-size: 24px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--journey-track);
  color: var(--journey-idle);
  transition: background-color 0.3s ease, color 0.3s ease;
}

.bar__goal--reached {
  background: var(--journey-progress);
  color: #fff;
}

@media (prefers-reduced-motion: reduce) {
  .bar__goal {
    transition: none;
  }
}
</style>
