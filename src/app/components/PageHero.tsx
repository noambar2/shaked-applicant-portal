import { createContext, useContext, type ReactNode } from "react";
import profileHero from "../../imports/heroes/profile.jpg";
import tasksHero from "../../imports/heroes/tasks.jpg";
import learningsHero from "../../imports/heroes/learnings.jpg";
import appointmentsHero from "../../imports/heroes/appointments.jpg";
import messagesHero from "../../imports/heroes/messages.jpg";
import inquiriesHero from "../../imports/heroes/inquiries.jpg";
import settingsHero from "../../imports/heroes/settings.jpg";

/** האם האתר מוצג בגרסה הקלאסית (תמונות בראש כל עמוד) */
export const ClassicVersionContext = createContext(false);
export const useClassicVersion = () =>
  useContext(ClassicVersionContext);

interface Hero {
  title: string;
  image: string;
  /** איזה חלק מהתמונה נשאר גלוי כשהיא נחתכת לגובה ה-hero */
  position: string;
}

// עמודים שלא מופיעים כאן (שאלונים, צ'אט, הורים ומלווים) מוצגים בלי hero
const HEROES: Record<string, Hero> = {
  profile: {
    title: "שלום ישראלה",
    image: profileHero,
    // החזית עוברת מאחורי הכרטיס, כך שהזכוכית מקבלת גם שמיים וגם אבן
    position: "center 48%",
  },
  tasks: {
    title: "משימות",
    image: tasksHero,
    position: "center 55%",
  },
  learnings: {
    title: "לומדות",
    image: learningsHero,
    position: "center 50%",
  },
  appointments: {
    title: "פגישות",
    image: appointmentsHero,
    position: "center 60%",
  },
  messages: {
    title: "הודעות",
    image: messagesHero,
    position: "center 22%",
  },
  inquiries: {
    title: "פניות",
    image: inquiriesHero,
    position: "center 8%",
  },
  settings: {
    title: "הגדרות",
    image: settingsHero,
    position: "center 40%",
  },
};

export function PageHero({
  page,
  children,
}: {
  page: string;
  /** תוכן שיושב על התמונה מתחת לכותרת */
  children?: ReactNode;
}) {
  const hero = HEROES[page];
  if (!hero) return null;

  return (
    <section className="page-hero relative isolate min-h-[140px] md:min-h-[200px] flex flex-col justify-end overflow-hidden bg-[#122736]">
      <img
        src={hero.image}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: hero.position }}
      />
      {/* שכבה כהה בגוון הכחול-כהה של האתר, מעט בהירה יותר */}
      <div className="hero-overlay absolute inset-0" />
      <div className="relative px-4 sm:px-6 md:px-10 pt-10 md:pt-6 pb-5 md:pb-6">
        {/* אותה טיפוגרפיה כמו כותרות העמודים, בלבן על התמונה */}
        <h1 className="font-bold text-white text-[28px] sm:text-[34px] tracking-tight text-right">
          {hero.title}
          <span className="text-[#69c600]">.</span>
        </h1>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </section>
  );
}
