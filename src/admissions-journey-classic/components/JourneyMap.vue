<script setup lang="ts">
/**
 * מפת המסלול: ה-path מצויר פעמיים (אפור, ומעליו כחול עד נקודת ההתקדמות),
 * העצירות מצוירות ב-SVG, והתוויות ב-HTML מעליהן כדי שיהיו נגישות ובעברית תקינה.
 */
import { JOURNEY_TRACK } from "../geometry";
import type { JourneyStepDisplay } from "../journey";
import { JOURNEY_NODE_RADIUS, JOURNEY_VIEWBOX } from "../journey.config";
import { JOURNEY_TEXTS } from "../journey.texts";
import JourneyNode from "./JourneyNode.vue";

defineProps<{
  steps: JourneyStepDisplay[];
  /** עד לאן הקו הכחול מגיע, בין 0 ל-1 */
  progress: number;
}>();

const { width, height } = JOURNEY_VIEWBOX;

/** רווח בין העצירה לתווית שמתחתיה, ביחידות של ה-viewBox */
const LABEL_GAP = 7;

function labelPosition(step: JourneyStepDisplay) {
  const top = step.y + JOURNEY_NODE_RADIUS[step.kind] + LABEL_GAP;
  return {
    left: `${(step.x / width) * 100}%`,
    top: `${(top / height) * 100}%`,
  };
}
</script>

<template>
  <div class="map" :style="{ aspectRatio: `${width} / ${height}` }">
    <svg :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
      <path class="map__track" :d="JOURNEY_TRACK.d" />
      <path
        class="map__track map__track--progress"
        :d="JOURNEY_TRACK.d"
        pathLength="1"
        :style="{ strokeDasharray: `${progress} 1` }"
      />
      <JourneyNode v-for="step in steps" :key="step.id" :step="step" />
    </svg>

    <ol class="map__labels">
      <li
        v-for="step in steps"
        :key="step.id"
        class="map__label"
        :class="[`map__label--${step.kind}`, `map__label--${step.status}`]"
        :style="labelPosition(step)"
        :aria-current="step.status === 'current' ? 'step' : undefined"
      >
        {{ step.label }}
        <span class="map__status">, {{ JOURNEY_TEXTS.status[step.status] }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.map {
  position: relative;
  inline-size: 100%;
  max-inline-size: 400px;
  margin: 12px auto 0;
}

svg {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  overflow: visible;
}

.map__track {
  fill: none;
  stroke: var(--journey-track);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.map__track--progress {
  stroke: var(--journey-progress);
}

.map__labels {
  list-style: none;
  margin: 0;
  padding: 0;
}

.map__label {
  position: absolute;
  translate: -50% 0;
  white-space: nowrap;
  line-height: 1.3;
  font-size: 13px;
  color: var(--journey-muted);
  transition: color 0.3s ease;
}

.map__label--milestone,
.map__label--current {
  font-size: 14px;
  font-weight: 700;
  color: var(--journey-ink);
}

/* מוסתר מהעין, נקרא ע"י קורא מסך */
.map__status {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .map__label {
    transition: none;
  }
}
</style>
