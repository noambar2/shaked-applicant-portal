<script setup lang="ts">
/**
 * מפת המסלול. שלוש שכבות לפי חשיבות:
 * מה שעוד לפנינו (קו דק ועצירות חיוורות), מה שכבר נעבר (קו מודגש ועצירות
 * מלאות), ו"עכשיו" (הדמות בקצה הקו ואבן הדרך הבאה מודגשת).
 * העצירות מצוירות ב-SVG, והתוויות ב-HTML מעליהן כדי שיהיו נגישות ובעברית תקינה.
 */
import { computed, useId } from "vue";
import { UserRound } from "lucide-vue-next";
import { JOURNEY_TRACK } from "../geometry";
import type { JourneyStepDisplay } from "../journey";
import { JOURNEY_NODE_RADIUS, JOURNEY_VIEWBOX } from "../journey.config";
import { JOURNEY_TEXTS } from "../journey.texts";
import JourneyNode from "./JourneyNode.vue";

const props = defineProps<{
  steps: JourneyStepDisplay[];
  /** איפה המועמד/ת נמצא/ת לאורך המסלול, בין 0 ל-1 */
  progress: number;
  /** הקו הגיע לעצירה האחרונה: הדמות מוסתרת, כי העצירה עצמה כבר מסומנת */
  complete: boolean;
}>();

const { width, height } = JOURNEY_VIEWBOX;
const { gradient } = JOURNEY_TRACK;
/** מיקום הדמות: הנקודה שבקצה הקו */
const marker = computed(() => JOURNEY_TRACK.pointAt(props.progress));
/** מזהה ייחודי לגרדיאנט, כדי שכמה מסלולים באותו עמוד לא יתנגשו */
const gradientId = `journey-gradient-${useId()}`;

/** רווח בין העצירה לתווית שמתחתיה, ביחידות של ה-viewBox */
const LABEL_GAP = 6;
const MARKER_ICON = 12;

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
      <defs>
        <linearGradient
          :id="gradientId"
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          :y1="gradient.from"
          :y2="gradient.to"
        >
          <stop
            v-for="(color, i) in gradient.colors"
            :key="color"
            :offset="i / (gradient.colors.length - 1)"
            :stop-color="color"
          />
        </linearGradient>
      </defs>

      <path class="map__trail" :d="JOURNEY_TRACK.d" />
      <path
        class="map__walked"
        :d="JOURNEY_TRACK.d"
        :stroke="`url(#${gradientId})`"
        pathLength="1"
        :style="{ strokeDasharray: `${progress} 1` }"
      />

      <JourneyNode v-for="step in steps" :key="step.id" :step="step" />

      <!-- הדמות יושבת על קצה הקו ונעה איתו -->
      <g
        class="map__marker"
        :class="{ 'map__marker--hidden': complete }"
        :transform="`translate(${marker.x} ${marker.y})`"
      >
        <circle class="map__marker-pulse" r="11" />
        <circle class="map__marker-body" r="10" />
        <UserRound
          :x="-MARKER_ICON / 2"
          :y="-MARKER_ICON / 2"
          :size="MARKER_ICON"
          :stroke-width="2.5"
        />
      </g>
    </svg>

    <ol class="map__labels">
      <li
        v-for="step in steps"
        :key="step.id"
        class="map__label"
        :class="[
          `map__label--${step.kind}`,
          `map__label--${step.status}`,
          {
            'map__label--filled': step.filled,
            'map__label--next': step.isNextMilestone,
          },
        ]"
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
  max-inline-size: 380px;
  margin: 16px auto 0;
}

svg {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  overflow: visible;
}

.map__trail,
.map__walked {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* מה שעוד לפנינו: קו דק ובהיר */
.map__trail {
  stroke: var(--journey-track);
  stroke-width: 2;
}

/* מה שכבר נעבר: קו מלא */
.map__walked {
  stroke-width: 4;
}

.map__marker {
  color: var(--journey-now);
  transition: opacity 0.3s ease, color 0.4s ease;
}

.map__marker--hidden {
  opacity: 0;
}

.map__marker-body {
  fill: var(--journey-surface);
  stroke: currentColor;
  stroke-width: 2;
}

.map__marker-pulse {
  fill: currentColor;
  opacity: 0.25;
  animation: journey-pulse 2s ease-out infinite;
}

@keyframes journey-pulse {
  from {
    scale: 1;
    opacity: 0.35;
  }
  to {
    scale: 2;
    opacity: 0;
  }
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
  font-size: 12px;
  color: var(--journey-faint);
  transition: color 0.3s ease;
}

.map__label--milestone {
  font-size: 14px;
  font-weight: 600;
}

/* מה שכבר נעבר נשאר קריא, אבל לא מתחרה ב"עכשיו" */
.map__label--filled {
  color: var(--journey-muted);
}

.map__label--milestone.map__label--filled {
  color: var(--journey-ink);
}

/* "עכשיו": המשימה שהדמות עומדת עליה, ואבן הדרך הבאה */
.map__label--task.map__label--current {
  font-size: 13px;
  font-weight: 700;
  color: var(--journey-ink);
}

.map__label--next {
  font-size: 15px;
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
  .map__marker,
  .map__label {
    transition: none;
  }

  .map__marker-pulse {
    animation: none;
  }
}
</style>
