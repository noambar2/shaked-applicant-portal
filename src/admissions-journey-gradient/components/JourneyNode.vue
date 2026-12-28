<script setup lang="ts">
/**
 * עצירה אחת על המסלול, מצוירת בתוך ה-SVG של המפה.
 * הושלמה: מלאה בצבע. הבאה בתור: טבעת מודגשת עם הילה. בהמשך: חיוורת.
 */
import { computed } from "vue";
import { Check } from "lucide-vue-next";
import { JOURNEY_ICONS } from "../icons";
import type { JourneyStepDisplay } from "../journey";
import { JOURNEY_NODE_RADIUS } from "../journey.config";

const props = defineProps<{ step: JourneyStepDisplay }>();

const RING_STROKE = 2.5;
const HALO_GAP = 6;
const MILESTONE_ICON = 18;
const TASK_ICON = 10;
/** משימה שעוד לא הגיעה קטנה יותר מאחת שהושלמה */
const UPCOMING_TASK_SCALE = 0.7;

/** העצירה מתמלאת רק כשהקו מגיע אליה */
const isDone = computed(() => props.step.filled);
const radius = computed(() => JOURNEY_NODE_RADIUS[props.step.kind]);
const icon = computed(() =>
  props.step.icon ? JOURNEY_ICONS[props.step.icon] : null,
);
const stateClass = computed(() =>
  props.step.isNextMilestone
    ? "node--next"
    : isDone.value
      ? "node--done"
      : "node--pending",
);
</script>

<template>
  <g
    v-if="step.kind === 'milestone'"
    class="node node--milestone"
    :class="stateClass"
    :style="{ '--node-color': step.color }"
  >
    <circle
      v-if="step.isNextMilestone"
      class="node__halo"
      :cx="step.x"
      :cy="step.y"
      :r="radius + HALO_GAP"
    />
    <circle
      class="node__body"
      :cx="step.x"
      :cy="step.y"
      :r="radius - RING_STROKE / 2"
      :stroke-width="RING_STROKE"
    />
    <component
      :is="icon"
      v-if="icon"
      class="node__icon"
      :x="step.x - MILESTONE_ICON / 2"
      :y="step.y - MILESTONE_ICON / 2"
      :size="MILESTONE_ICON"
      :stroke-width="1.75"
    />
  </g>

  <g
    v-else
    class="node node--task"
    :class="stateClass"
    :style="{ '--node-color': step.color }"
  >
    <circle
      class="node__body"
      :cx="step.x"
      :cy="step.y"
      :r="(radius - RING_STROKE / 2) * (isDone ? 1 : UPCOMING_TASK_SCALE)"
      :stroke-width="RING_STROKE"
    />
    <Check
      v-if="isDone"
      class="node__icon"
      :x="step.x - TASK_ICON / 2"
      :y="step.y - TASK_ICON / 2"
      :size="TASK_ICON"
      :stroke-width="3"
    />
  </g>
</template>

<style scoped>
.node__body {
  fill: var(--journey-surface);
  stroke: var(--journey-track);
  transition: fill 0.3s ease, stroke 0.3s ease;
}

.node__icon {
  color: var(--journey-idle);
  transition: color 0.3s ease;
}

/* הושלמה: מלאה בצבע, אייקון לבן */
.node--done .node__body {
  fill: var(--node-color);
  stroke: var(--node-color);
}

.node--done .node__icon {
  color: #fff;
}

/* אבן הדרך הבאה */
.node--next .node__body {
  stroke: var(--node-color);
}

.node--next .node__icon {
  color: var(--node-color);
}

.node__halo {
  fill: color-mix(in srgb, var(--node-color) 16%, transparent);
}

/* משימה שעוד לא הושלמה: נקודה קטנה על השביל */
.node--task:not(.node--done) .node__body {
  stroke: var(--journey-idle);
}

@media (prefers-reduced-motion: reduce) {
  .node__body,
  .node__icon {
    transition: none;
  }
}
</style>
