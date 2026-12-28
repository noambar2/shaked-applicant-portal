<script setup lang="ts">
/**
 * פס ההתקדמות שמעל המפה: מקטע לכל שלב, ומדליית הסיום בקצה.
 * בכוונה בצבע אחיד אחד (--journey-bar), כדי שהצבעוניות תישאר למפה עצמה.
 */
import { Award } from "lucide-vue-next";
import { JOURNEY_TEXTS } from "../journey.texts";

defineProps<{
  done: number;
  total: number;
  /** כמה מקטעים צבועים כרגע. עוקב אחרי העצירות שהקו כבר הגיע אליהן. */
  filled: number;
}>();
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
    <span
      v-for="n in total"
      :key="n"
      class="bar__segment"
      :class="{ 'bar__segment--done': n <= filled }"
    />
    <span class="bar__goal" :class="{ 'bar__goal--reached': filled >= total }">
      <Award :size="12" :stroke-width="2" />
    </span>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  gap: 4px;
}

.bar__segment {
  flex: 1;
  block-size: 4px;
  border-radius: 999px;
  background: var(--journey-track);
  transition: background-color 0.4s ease;
}

.bar__segment--done {
  background: var(--journey-bar);
}

.bar__goal {
  flex: none;
  inline-size: 20px;
  block-size: 20px;
  margin-inline-start: 2px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--journey-track);
  color: var(--journey-idle);
  transition: background-color 0.4s ease, color 0.4s ease;
}

.bar__goal--reached {
  background: var(--journey-bar);
  color: #fff;
}

@media (prefers-reduced-motion: reduce) {
  .bar__segment,
  .bar__goal {
    transition: none;
  }
}
</style>
