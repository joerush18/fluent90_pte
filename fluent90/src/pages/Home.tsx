import { Link } from "react-router-dom";
import { getProvider } from "../ai/provider";
import ProgressDemo from "../components/landing/ProgressDemo";
import {
  TESTIMONIAL_LABEL,
  TESTIMONIALS,
} from "../components/landing/landingContent";
import { startTour } from "../components/onboarding/Tour";
import { QUESTION_TYPES } from "../domain/questionTypes";
import { SECTIONS } from "../domain/sections";
import type { QuestionTypeId, Section } from "../domain/types";
import { loadSettings } from "../storage/settings";
import { allQuestions } from "../content";

const TYPE_IDS = Object.keys(QUESTION_TYPES) as QuestionTypeId[];
const TYPE_COUNT = TYPE_IDS.length;

const QUESTION_COUNT = allQuestions().length;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-slate-300 dark:focus-visible:ring-offset-slate-950";

/** Full-bleed band: cancels the shell's <main> padding so the colour reaches the edges. */
const bleed = "-mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10";

/** Card colour and icon per test part. Literal classes so Tailwind keeps them. */
const PART_STYLE: Record<Section, { tile: string; icon: string }> = {
  "speaking-writing": {
    tile: "bg-pink-pastel",
    icon: "M10 2a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Zm-6 8h2a4 4 0 0 0 8 0h2a6 6 0 0 1-5 5.9V18H9v-2.1A6 6 0 0 1 4 10Z",
  },
  reading: {
    tile: "bg-pastel-blue",
    icon: "M2 4.5C4.5 3.5 7 3.6 9 5v11c-2-1.4-4.5-1.5-7-.5v-11Zm16 0v11c-2.5-1-5-.9-7 .5V5c2-1.4 4.5-1.5 7-.5Z",
  },
  listening: {
    tile: "bg-pastel-mint",
    icon: "M10 2a7 7 0 0 0-7 7v5a3 3 0 0 0 3 3h1v-7H5V9a5 5 0 0 1 10 0v1h-2v7h1a3 3 0 0 0 3-3V9a7 7 0 0 0-7-7Z",
  },
};

const AVATAR = ["bg-lemon", "bg-pastel-blue", "bg-pink-pastel"];

function Eyebrow({
  children,
  tone = "!bg-lemon",
}: {
  children: string;
  tone?: string;
}) {
  return (
    <p className={`clay-chip ${tone} !text-ink dark:!border-ink`}>{children}</p>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
}: {
  id: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
      >
        {title}
      </h2>
    </div>
  );
}

function Badge({
  className,
  tone,
  path,
}: {
  className: string;
  tone: string;
  path: string;
}) {
  return (
    <span
      aria-hidden
      className={`absolute z-10 hidden h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-ink shadow-[4px_4px_0_#2D3748] sm:flex motion-safe:animate-float ${tone} ${className}`}
    >
      <svg viewBox="0 0 20 20" className="h-7 w-7 fill-ink">
        <path d={path} />
      </svg>
    </span>
  );
}

function Tick({ children }: { children: string }) {
  return (
    <li className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
      <span
        aria-hidden
        className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-pastel-mint"
      >
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-ink">
          <path d="M8 13.6 4.4 10 3 11.4l5 5 9-9L15.6 6 8 13.6Z" />
        </svg>
      </span>
      {children}
    </li>
  );
}

export default function Home() {
  const settings = loadSettings();
  const active =
    settings.provider === "none"
      ? "basic scoring (no AI)"
      : getProvider(settings).label;

  return (
    <div className="space-y-20 pb-8">
      {/* Hero */}
      <section
        className={`${bleed} -mt-8 border-b-[3px] border-ink bg-band py-12 sm:py-16 lg:-mt-10 dark:border-slate-600 dark:bg-slate-900`}
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <Eyebrow tone="!bg-pastel-mint">{`All ${TYPE_COUNT} PTE Academic question types`}</Eyebrow>
            <h1 className="mt-5 text-lg font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300">
              Fluent90
            </h1>
            <p className="mt-2 font-display text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Practise PTE.{" "}
              <span className="text-indigo-700 dark:text-indigo-400">
                Score higher.
              </span>{" "}
              Enjoy it.
            </p>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              {`Practise all ${TYPE_COUNT} PTE Academic question types in your browser, sit timed mock tests, and see where you stand. Free, no account. Writing, reading and listening answers stay in your browser; speaking answers are transcribed by your browser's speech service (in Chrome, Google's servers), and with an AI provider your answers go to that provider.`}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/practice" className="clay-btn clay-btn-primary">
                Start practising free
              </Link>
              <Link to="/mock" className="clay-btn clay-btn-mint">
                Take a mock test
              </Link>
              <button
                type="button"
                onClick={startTour}
                className={`inline-flex h-11 items-center rounded-lg px-3 text-sm font-bold text-slate-700 underline underline-offset-4 hover:text-slate-900 dark:text-slate-200 ${focusRing}`}
              >
                Take the tour
              </button>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {[
                [String(TYPE_COUNT), "question types"],
                [String(QUESTION_COUNT), "practice questions"],
                ["10–90", "score estimate"],
              ].map(([n, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    {label}
                  </dt>
                  <dd className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                    {n}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <Badge
              className="-left-6 -top-6"
              tone="bg-pink-pastel"
              path="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"
            />
            <Badge
              className="-bottom-6 -right-4 [animation-delay:-3s]"
              tone="bg-lemon"
              path="M10 2a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Zm-6 8h2a4 4 0 0 0 8 0h2a6 6 0 0 1-5 5.9V18H9v-2.1A6 6 0 0 1 4 10Z"
            />
            <ProgressDemo compact />
          </div>
        </div>
      </section>

      {/* Course catalogue */}
      <section
        aria-labelledby="home-catalogue"
        className="mx-auto max-w-6xl space-y-10"
      >
        <SectionHeading
          id="home-catalogue"
          eyebrow="The course"
          title="Explore the course"
        />
        <ul className="grid gap-8 md:grid-cols-3">
          {SECTIONS.map((s) => {
            const types = TYPE_IDS.filter(
              (t) => QUESTION_TYPES[t].section === s.id,
            );
            const style = PART_STYLE[s.id];
            return (
              <li key={s.id}>
                <Link
                  to={`/practice#section-${s.id}`}
                  className={`clay group flex h-full flex-col p-6 motion-safe:hover:-translate-x-0.5 motion-safe:hover:-translate-y-0.5 ${focusRing}`}
                >
                  <span
                    className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-ink ${style.tile}`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-7 w-7 fill-ink"
                      aria-hidden
                    >
                      <path d={style.icon} />
                    </svg>
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {s.blurb}
                  </p>
                  <p className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">{`${types.length} question types`}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {types.slice(0, 3).map((t) => (
                      <li key={t} className="clay-chip">
                        {QUESTION_TYPES[t].label}
                      </li>
                    ))}
                  </ul>
                  <span
                    aria-hidden
                    className="mt-auto pt-6 text-sm font-extrabold text-indigo-700 motion-safe:transition group-hover:translate-x-1 dark:text-indigo-400"
                  >
                    Start this part →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Progress demo */}
      <section
        aria-labelledby="home-progress"
        className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2"
      >
        <div className="space-y-4">
          <Eyebrow tone="!bg-pastel-blue">Progress</Eyebrow>
          <h2
            id="home-progress"
            className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Track your progress
          </h2>
          <p className="text-lg leading-8 text-slate-600 dark:text-slate-300">
            Every answer feeds an estimated 10–90 score for each skill, a 30-day
            trend and a streak, so you always know what to practise next.
          </p>
          <Link to="/dashboard" className="clay-btn clay-btn-ghost text-sm">
            Open your dashboard
          </Link>
        </div>
        <ProgressDemo />
      </section>

      {/* Testimonials */}
      <section
        aria-labelledby="home-testimonials"
        className={`${bleed} border-y-[3px] border-ink bg-mint-band py-16 dark:border-slate-600 dark:bg-slate-900`}
      >
        <div className="mx-auto max-w-6xl space-y-8">
          <SectionHeading
            id="home-testimonials"
            eyebrow="Learners"
            title="What practice feels like"
          />
          <p className="text-center text-sm font-semibold text-slate-600 dark:text-slate-300">
            {TESTIMONIAL_LABEL}
          </p>
          <ul className="grid gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <li key={t.initials}>
                <figure className="clay flex h-full flex-col p-6">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-7 w-7 fill-indigo-600 dark:fill-indigo-400"
                    aria-hidden
                  >
                    <path d="M9.5 6C6.5 7.2 4.8 9.6 4.8 13v5h6v-6H8c.1-2 1.1-3.3 3-4.1L9.5 6Zm9 0c-3 1.2-4.7 3.6-4.7 7v5h6v-6H17c.1-2 1.1-3.3 3-4.1L18.5 6Z" />
                  </svg>
                  <blockquote className="mt-3 flex-1 text-base leading-7 text-slate-700 dark:text-slate-200">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span
                      aria-hidden
                      className={`flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink font-display text-sm font-bold text-ink ${AVATAR[i % 3]}`}
                    >
                      {t.initials}
                    </span>
                    <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      {t.role}
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Enrolment CTA */}
      <section
        aria-labelledby="home-enrol"
        className={`clay-band ${bleed}  border-b-[3px] border-ink py-16 dark:border-slate-600 border-ink`}
      >
        <div className="clay mx-auto max-w-3xl px-6 py-10 text-center sm:px-12">
          <h2
            id="home-enrol"
            className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Start your PTE practice today
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-slate-600 dark:text-slate-300">
            {`${TYPE_COUNT} question types, timed mock tests and instant feedback, ready when you are.`}
          </p>
          <div className="mt-7 flex justify-center">
            <Link to="/practice" className="clay-btn clay-btn-primary">
              Start practising free
            </Link>
          </div>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3">
            <Tick>No account needed</Tick>
            <Tick>Progress stays in this browser</Tick>
          </ul>
        </div>
      </section>

      {/* How scoring works */}
      <section
        aria-labelledby="home-scoring"
        className="clay mx-auto flex max-w-6xl flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="space-y-1.5">
          <h2
            id="home-scoring"
            className="text-lg font-bold text-slate-900 dark:text-white"
          >
            How scoring works
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Reading and listening answers are scored exactly. Speaking and
            writing get a quick built-in estimate, or real feedback from an
            optional AI provider: Gemini, Groq (with Whisper) or Ollama on your
            own computer.
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-200">
            Active: <span className="font-bold">{active}</span>
          </p>
        </div>
        <Link
          to="/settings"
          className="clay-btn clay-btn-ghost shrink-0 text-sm"
        >
          Choose AI provider
        </Link>
      </section>

      <footer className="mx-auto max-w-6xl border-t-2 border-slate-200 pt-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
        Fluent90 is an independent practice tool. PTE Academic is a trademark of
        its owner.
      </footer>
    </div>
  );
}
