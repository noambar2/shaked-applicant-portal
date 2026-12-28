import { useState } from "react";
import { AdmissionsJourney as ClassicJourney } from "../../admissions-journey-classic";
import {
  JOURNEY_STEP_IDS,
  JOURNEY_STEPS,
  AdmissionsJourney as GradientJourney,
  type JourneyStepId,
} from "../../admissions-journey-gradient";
import journeySvg from "../../admissions-journey-svg/admissions-journey.svg?no-inline";
import { SectionHeading } from "./TasksAppointmentsPage";
import { FilterChip, PAGE_CONTAINER } from "./primitives";
import { VueIsland } from "./VueIsland";

/** שמות מצבי ההדגמה ששונים מהשם של השלב עצמו */
const DEMO_LABELS: Partial<Record<JourneyStepId, string>> = {
  "enrolment": "לפני פתיחת השנה - הרישום הושלם",
};

type Design = "gradient" | "classic" | "svg";

const DESIGN_LABELS: Record<Design, string> = {
  gradient: "גרדיאנט",
  classic: "קלאסי",
  svg: "קלאסי חדש",
};

/** שתי הגרסאות שהן קומפוננטות Vue. שתיהן מקבלות את אותו prop. */
const VUE_DESIGNS = { gradient: GradientJourney, classic: ClassicJourney };

/**
 * עמוד "הורים ומלווים": מציג להורה איפה המועמד/ת נמצא/ת במסלול הקבלה.
 * המסלול עצמו קיים בשלוש גרסאות: שתי קומפוננטות Vue
 * (src/admissions-journey-gradient ו-src/admissions-journey-classic),
 * וקובץ SVG עצמאי עם אנימציה (src/admissions-journey-svg) שמקבל רק מספר שלב.
 * הבקרות שמתחת לכרטיס הן להדגמה בלבד: גרסת העיצוב, והנתון שבאתר יגיע מהשרת.
 */
export default function ParentsPage() {
  const [reachedStep, setReachedStep] = useState<JourneyStepId>("prep-module");
  const [design, setDesign] = useState<Design>("gradient");
  /** המספר שקובץ ה-SVG מקבל: כמה שלבים הושלמו */
  const stepNumber = JOURNEY_STEP_IDS.indexOf(reachedStep);

  return (
    <section className="px-4 sm:px-6 md:px-10 pt-8 pb-12">
      <div className={PAGE_CONTAINER}>
        <SectionHeading
          title="מסלול הקבלה"
          subtitle="כאן אפשר לראות איפה ישראלה נמצאת בדרך לפתיחת השנה."
        />

        {design === "svg" ? (
          // הקובץ מקבל את מספר השלב אחרי #. ה-key טוען אותו מחדש בכל שינוי,
          // כדי שהאנימציה תרוץ מההתחלה.
          <div className="rounded-[14px] bg-white p-4">
            <img
              key={stepNumber}
              src={`${journeySvg}${journeySvg.includes("?") ? "&" : "?"}step=${stepNumber}#${stepNumber}`}
              alt={`מסלול הקבלה: ${stepNumber} מתוך ${JOURNEY_STEP_IDS.length - 1} שלבים הושלמו`}
              className="block w-full"
            />
          </div>
        ) : (
          <VueIsland
            key={design}
            component={VUE_DESIGNS[design]}
            props={{ reachedStep }}
          />
        )}

        {/* בקרות ההדגמה מתחת לכרטיס, כדי שהמסלול ייראה ראשון כשהעמוד עולה */}
        <div
          role="group"
          aria-label="בקרות הדגמה"
          className="mt-5 rounded-[10px] bg-[rgba(23,28,35,0.04)] p-3"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12px] font-semibold text-[rgba(23,28,35,0.62)]">
              גרסת העיצוב
            </p>
            <div className="inline-flex items-center gap-1 rounded-full bg-[rgba(23,28,35,0.06)] p-1">
              {(Object.keys(DESIGN_LABELS) as Design[]).map((option) => (
                <button
                  key={option}
                  onClick={() => setDesign(option)}
                  aria-pressed={design === option}
                  className={`rounded-full px-3 py-1 text-[13px] whitespace-nowrap transition-colors ${
                    design === option
                      ? "bg-white text-[#008ff0] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                      : "text-[rgba(23,28,35,0.62)] hover:text-[#171c23]"
                  }`}
                >
                  {DESIGN_LABELS[option]}
                </button>
              ))}
            </div>
          </div>
          <p className="mb-2 text-[12px] font-semibold text-[rgba(23,28,35,0.62)]">
            מצב לדוגמה: השלב האחרון שהושלם
          </p>
          <div className="flex flex-wrap gap-1.5">
            {JOURNEY_STEPS.map((step) => (
              <FilterChip
                key={step.id}
                active={step.id === reachedStep}
                onClick={() => setReachedStep(step.id)}
              >
                {DEMO_LABELS[step.id] ?? step.label}
              </FilterChip>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
