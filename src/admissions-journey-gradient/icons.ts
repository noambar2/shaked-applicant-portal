import type { Component } from "vue";
import { Award, ClipboardCheck, Flag, Puzzle, ScrollText } from "lucide-vue-next";
import type { JourneyIconName } from "./journey.config";

/** מיפוי שמות האייקונים שבקונפיג לקומפוננטות */
export const JOURNEY_ICONS: Record<JourneyIconName, Component> = {
  flag: Flag,
  scroll: ScrollText,
  clipboard: ClipboardCheck,
  puzzle: Puzzle,
  award: Award,
};
