<script setup lang="ts">
/** עצירה אחת על המסלול, מצוירת בתוך ה-SVG של המפה */
import { computed } from "vue";
import { Check } from "lucide-vue-next";
import { JOURNEY_ICONS } from "../icons";
import type { JourneyStepDisplay } from "../journey";
import { JOURNEY_NODE_RADIUS } from "../journey.config";

const props = defineProps<{ step: JourneyStepDisplay }>();

const MILESTONE_STROKE = 6;
const TASK_STROKE = 4;
const MILESTONE_ICON = 22;
const TASK_ICON = 12;

/** העצירה מתמלאת רק כשהקו מגיע אליה */
const isDone = computed(() => props.step.filled);
const radius = computed(() => JOURNEY_NODE_RADIUS[props.step.kind]);
const icon = computed(() =>
  props.step.icon ? JOURNEY_ICONS[props.step.icon] : null,
);
/** אבן דרך נצבעת בצבע שלה רק אחרי שהושלמה */
const milestoneColor = computed(() =>
  isDone.value ? props.step.color : undefined,
);
</script>

<template>
  <g
    v-if="step.kind === 'milestone'"
    class="node node--milestone"
    :class="{ 'node--done': isDone }"
    :style="{ color: milestoneColor }"
  >
    <circle
      class="node__ring"
      :cx="step.x"
      :cy="step.y"
      :r="radius - MILESTONE_STROKE / 2"
      :stroke-width="MILESTONE_STROKE"
    />
    <component
      :is="icon"
      v-if="icon"
      :x="step.x - MILESTONE_ICON / 2"
      :y="step.y - MILESTONE_ICON / 2"
      :size="MILESTONE_ICON"
      :stroke-width="1.75"
    />
  </g>

  <g v-else class="node node--task" :class="{ 'node--done': isDone }">
    <circle
      v-if="step.status === 'current'"
      class="node__halo"
      :cx="step.x"
      :cy="step.y"
      :r="radius + 6"
    />
    <circle
      class="node__ring"
      :cx="step.x"
      :cy="step.y"
      :r="radius - TASK_STROKE / 2"
      :stroke-width="TASK_STROKE"
    />
    <Check
      v-if="isDone"
      :x="step.x - TASK_ICON / 2"
      :y="step.y - TASK_ICON / 2"
      :size="TASK_ICON"
      :stroke-width="3.5"
    />
    <circle v-else class="node__dot" :cx="step.x" :cy="step.y" r="3.5" />
  </g>
</template>

<style scoped>
.node {
  color: var(--journey-idle);
  transition: color 0.3s ease;
}

.node__ring {
  fill: var(--journey-surface);
  stroke: currentColor;
  transition: stroke 0.3s ease;
}

/* אבן דרך שעוד לא הושלמה: טבעת בצבע המסלול ואייקון אפור */
.node--milestone:not(.node--done) .node__ring {
  stroke: var(--journey-track);
}

.node--task.node--done {
  color: var(--journey-done);
}

.node__dot {
  fill: currentColor;
}

.node__halo {
  fill: var(--journey-track);
  opacity: 0.7;
}

@media (prefers-reduced-motion: reduce) {
  .node,
  .node__ring {
    transition: none;
  }
}
</style>
