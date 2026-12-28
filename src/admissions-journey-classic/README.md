# מסלול הקבלה - קומפוננטת Vue (גרסה קלאסית)

מציגה איפה המועמד/ת נמצא/ת במסלול הקבלה: שורת סיכום, פס התקדמות עם דמות,
ומפה מתפתלת עם העצירות. זו הגרסה לפי העיצוב המקורי: קו עבה בכחול, אבני דרך
כטבעות בצבעים שונים, ומשימות עם וי ירוק.

גרסה שנייה, עם גרדיאנט ודמות שנעה על המסלול, נמצאת ב-`admissions-journey-gradient/`.
שתי הגרסאות מקבלות את אותו prop ואפשר להחליף ביניהן בלי לשנות את הקוד שקורא להן.

## שילוב באתר

1. מעתיקים את התיקייה `admissions-journey-classic/` לפרויקט.
2. תלויות: `vue` 3.5 ומעלה ו-`lucide-vue-next`. אין תלות ב-Tailwind, העיצוב
   כולו ב-`<style scoped>`.
3. הפונט הוא Noto Sans Hebrew, כמו בשאר האתר.

```vue
<script setup lang="ts">
import { AdmissionsJourney, type JourneyStepId } from "@/admissions-journey-classic";

const reachedStep: JourneyStepId = await api.getJourneyStep(); // מהשרת
</script>

<template>
  <AdmissionsJourney :reached-step="reachedStep" />
</template>
```

| prop | מה |
|---|---|
| `reachedStep` | מזהה השלב האחרון שהושלם. `"start"` לפני שהושלם משהו, `"start-of-studies"` בסיום. |

המזהים, לפי הסדר: `start`, `prep-module`, `application-day`, `selection-day`,
`preferences`, `interviews`, `offer`, `enrolment`, `start-of-studies`.
מזהה לא מוכר מתנהג כמו `start`, ומדווח באזהרה ב-console.

## מבנה

```
journey.config.ts   ← השלבים, המלל, הצבעים וצורת המסלול. הקובץ היחיד שמשנים.
geometry.ts         ← מחבר את קטעי המסלול ומחשב מיקום ומרחק לכל עצירה
journey.ts          ← resolveJourney: סטטוס לכל שלב, מונה, השלב הבא, אורך הקו הכחול
journey.texts.ts    ← כל המלל שמוצג או מוקרא (חוץ משמות השלבים)
useJourneyMotion.ts ← התנועה אל המצב הנוכחי, והרגע שבו כל עצירה מתמלאת
icons.ts            ← מיפוי שמות האייקונים לקומפוננטות
AdmissionsJourney.vue        ← הקומפוננטה לשילוב
components/
  JourneyProgressBar.vue      ← הפס העליון
  JourneyMap.vue              ← המסלול והתוויות
  JourneyNode.vue             ← עצירה אחת
```

`journey.config.ts`, `geometry.ts` ו-`journey.ts` הם TS נקי בלי Vue ובלי DOM,
כך שאפשר לבדוק אותם ב-unit tests ולהריץ ב-SSR.

## איך זה עובד

- **כל התצוגה נגזרת מנתון אחד.** `resolveJourney(reachedStep)` מחזירה את
  הסטטוס של כל שלב (`done` / `current` / `upcoming`), את המונה, את אבן הדרך
  הבאה ואת אורך הקו הכחול. הפס העליון והמפה קוראים מאותה תוצאה.
- **המסלול מוגדר בקטעים.** לכל שלב בקונפיג יש `path`: הקטע מהשלב הקודם אליו,
  בפקודות SVG מוחלטות `L` ו-`C`. נקודת הסיום של הקטע היא מיקום העצירה, ולכן
  עצירה תמיד יושבת על הקו.
- **הקו הכחול** הוא אותו path עם `stroke-dasharray`, שמתעדכן בכל פריים של התנועה.
- **אורך הקו הכחול:** כשהשלב הבא הוא משימה (נקודה קטנה) הקו מגיע עד אליה.
  כשהשלב הבא הוא אבן דרך, הקו מתקדם מעט אחרי השלב האחרון (`JOURNEY_LEAD`).
- **"השלב הבא"** בשורת הסיכום הוא אבן הדרך הבאה, לא המשימה הבאה.

- **תנועה:** בכל טעינה ובכל שינוי מצב ההתקדמות נעה בהדרגה אל המצב החדש (בטעינה,
  מאפס), ועצירה מתמלאת ברגע שהקו מגיע אליה. התנועה מחושבת ב-`useJourneyMotion.ts`
  ולא ב-CSS, כדי שהקו, הדמות והעצירות יזוזו מאותו מקור. המשך בקבוע `JOURNEY_MOVE_MS`.

## שינויים נפוצים

- **מלל, אייקון או צבע של שלב:** ב-`JOURNEY_STEPS`.
- **הוספת שלב:** מוסיפים רשומה ל-`JOURNEY_STEPS` במקום המתאים, עם `path` מהעצירה
  הקודמת (ומעדכנים את ה-`path` של השלב שאחריה). המזהים נגזרים מהרשימה לבד.
- **ניסוח של כותרת או של טקסט לקורא מסך:** ב-`journey.texts.ts`.
- **צבעים כלליים:** משתני ה-CSS `--journey-*` על `.journey`
  (ב-`AdmissionsJourney.vue`). אפשר לדרוס אותם מבחוץ.
- **כרטיס:** הקומפוננטה מציירת בעצמה את הכרטיס הלבן. אם האתר עוטף אותה בכרטיס
  משלו, מאפסים את `background`, `border-radius` ו-`padding` של `.journey`.

## נגישות

התוויות הן רשימה מסודרת (`<ol>`) עם `aria-current="step"` על השלב הנוכחי
וסטטוס מוסתר לקורא מסך. ה-SVG עצמו `aria-hidden`. האנימציות מבוטלות
ב-`prefers-reduced-motion`.
