'use client';

import profileImg from '@/assets/profile.jpg';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Check } from 'lucide-react';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';

/* -------------------------------------------------------------------------- */
/*  EDIT THESE FIRST                                                          */
/* -------------------------------------------------------------------------- */
const PREORDER_URL = 'https://selar.com/beforeyouquitthe9to5toownershiptransitionplan';
const CONSULT_URL = '/9-to-5-to-ownership'; // confirm this page is live
const BOOK_RELEASE = 'January 2027'; // quiz copy says January 2027, book page says Nov 5th 2026. Confirm.

type Area = 'finances' | 'business' | 'support' | 'mindset' | 'timing';

// Tie rule for the focus area follows this order
const AREA_ORDER: Area[] = ['finances', 'business', 'support', 'mindset', 'timing'];

const AREAS: Record<Area, { label: string; focus: string }> = {
  finances: {
    label: 'Finances',
    focus: 'Build your safety net first. Know your monthly costs, clear costly debt and grow your savings while your salary still pays the bills.',
  },
  business: {
    label: 'Business viability',
    focus: 'Test your idea with real customers. Evidence that someone will pay is worth more than a perfect plan.',
  },
  support: {
    label: 'Support systems',
    focus: 'Gather your people. Talk to those closest to you and find a mentor or community who has made this move.',
  },
  mindset: {
    label: 'Mindset',
    focus: 'Get comfortable with uncertainty. Practise making decisions with incomplete information, in small and safe steps.',
  },
  timing: {
    label: 'Timing',
    focus: 'Set a date and work backwards. Turn your exit into milestones you can check off.',
  },
};

// PLACEHOLDER QUESTIONS. Replace with the final 12 from your quiz copy.
const QUESTIONS: { area: Area; text: string }[] = [
  { area: 'finances', text: 'I have at least six months of living costs saved.' },
  { area: 'finances', text: 'I know exactly what I spend each month.' },
  { area: 'finances', text: 'I have no heavy debt that would strain me without a salary.' },
  { area: 'business', text: 'I can name the people who would pay for what I offer.' },
  { area: 'business', text: 'Someone has already paid me for it, or I have tested it.' },
  { area: 'business', text: 'I know how my business will make money.' },
  { area: 'mindset', text: 'I can stay calm when the outcome is uncertain.' },
  { area: 'mindset', text: 'I am willing to keep my job until my plan is ready.' },
  { area: 'support', text: 'The people closest to me back my plan.' },
  { area: 'support', text: 'I have a mentor or community who has done this before.' },
  { area: 'timing', text: 'I have a target date and milestones to reach it.' },
  { area: 'timing', text: 'Nothing major in the next 12 months would pull my focus away.' },
];

// PLACEHOLDER SCORE BANDS (out of 12). Match these to your quiz copy.
function getProfile(score: number) {
  if (score >= 9)
    return {
      name: 'Ready to Own It',
      text: 'Your foundations are strong. Your next step is a clear exit timeline and the discipline to follow it.',
    };
  if (score >= 5)
    return {
      name: 'Almost Ready',
      text: 'You have solid pieces in place and a few gaps to close. Close them deliberately and your exit becomes a decision, not a jump.',
    };
  return {
    name: 'Not Quite Yet',
    text: 'That is useful to know now, while you still have a salary. You have found out early what to build.',
  };
}

const faqs = [
  { q: 'Is the quiz really free?', a: 'Yes. You can take it and see your result without paying or signing up.' },
  { q: 'How long does it take?', a: 'About five minutes.' },
  {
    q: 'Do I need to give my email address?',
    a: 'No. You see your result straight away. Your email is only needed if you want your full profile sent to you.',
  },
  {
    q: 'Will this tell me whether I should quit?',
    a: 'No. It shows how ready you are across five areas, so you can decide for yourself. It is a snapshot, not a verdict or personal advice.',
  },
  {
    q: 'What if I score low?',
    a: 'That is useful information, and it costs you nothing to find out now. A low score means you have found out early what to build, while you still have a salary.',
  },
  { q: 'Can I retake it?', a: 'Yes, as often as you like. Many people retake it each quarter.' },
  {
    q: 'Do I need the book to use it?',
    a: 'No. The quiz stands on its own. The book gives you the plan behind each result.',
  },
];

/* -------------------------------------------------------------------------- */

const NAVY = 'bg-[#0b1530]';
const display = 'font-extrabold uppercase leading-[1.05] tracking-tight';
const label = 'text-xs font-bold uppercase tracking-[0.3em] text-orange-600';
const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } };

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ButtonLink({
  href,
  children,
  variant = 'orange',
}: {
  href: string;
  children: React.ReactNode;
  variant?: 'orange' | 'navy' | 'light';
}) {
  const styles = {
    orange: 'bg-orange-600 text-white hover:bg-orange-700',
    navy: 'bg-[#0b1530] text-white hover:bg-orange-600',
    light: 'bg-white text-[#0b1530] hover:bg-orange-100',
  }[variant];
  const cls = `inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-bold uppercase tracking-wider shadow-lg transition-colors duration-200 ${styles}`;
  const inner = (
    <>
      {children}
      <ArrowRight className="h-5 w-5" />
    </>
  );
  return href.startsWith('/') ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <a href={href} className={cls}>
      {inner}
    </a>
  );
}

function Quiz() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [email, setEmail] = useState('');
  const [newsletter, setNewsletter] = useState(false); // unticked by default
  const [emailSent, setEmailSent] = useState(false);

  const done = answers.length === QUESTIONS.length;

  const answer = (yes: boolean) => {
    setAnswers([...answers, yes]);
    setIndex(index + 1);
  };
  const back = () => {
    setAnswers(answers.slice(0, -1));
    setIndex(Math.max(0, index - 1));
  };
  const retake = () => {
    setAnswers([]);
    setIndex(0);
    setEmailSent(false);
  };

  // Score per area, and the weakest area (ties resolved by AREA_ORDER)
  const scores = AREA_ORDER.map((area) => {
    const qs = QUESTIONS.map((q, i) => ({ ...q, i })).filter((q) => q.area === area);
    const yes = qs.filter((q) => answers[q.i]).length;
    return { area, yes, total: qs.length, ratio: yes / qs.length };
  });
  const total = answers.filter(Boolean).length;
  const weakest = scores.reduce((low, s) => (s.ratio < low.ratio ? s : low), scores[0]);
  const profile = getProfile(total);

  // Connect to your email tool. Send: email, newsletter opt-in, profile.name, weakest.area
  const handleEmail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmailSent(true);
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-600/30';

  if (!done) {
    const q = QUESTIONS[index];
    return (
      <div className="rounded-3xl bg-white p-6 shadow-xl sm:p-10">
        <div className="flex items-center justify-between text-sm font-bold text-[#0b1530]">
          <span>
            Question {index + 1} of {QUESTIONS.length}
          </span>
          <span className="text-orange-600">{AREAS[q.area].label}</span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={index}
        >
          <div
            className="h-full bg-orange-600 transition-all duration-300"
            style={{ width: `${(index / QUESTIONS.length) * 100}%` }}
          />
        </div>
        <h3 className="mt-8 min-h-[4.5rem] text-2xl font-extrabold leading-snug text-[#0b1530] sm:text-3xl">
          {q.text}
        </h3>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => answer(true)}
            className="rounded-full bg-orange-600 px-6 py-4 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-700"
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => answer(false)}
            className="rounded-full border-2 border-[#0b1530] px-6 py-[14px] text-sm font-bold uppercase tracking-wider text-[#0b1530] transition-colors hover:bg-[#0b1530] hover:text-white"
          >
            Not yet
          </button>
        </div>
        {index > 0 && (
          <button
            type="button"
            onClick={back}
            className="mt-6 text-sm font-semibold text-slate-500 underline hover:text-orange-700"
          >
            Back
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white p-6 text-left shadow-xl sm:p-10">
      <p className={label}>Your readiness profile</p>
      <h3 className={`${display} mt-3 text-4xl text-[#0b1530] sm:text-6xl`}>{profile.name}</h3>
      <p className="mt-2 text-lg font-bold text-orange-600">{total} of {QUESTIONS.length} answered Yes</p>
      <p className="mt-4 text-lg leading-relaxed text-slate-600">{profile.text}</p>

      <div className="mt-8 space-y-4">
        {scores.map((s) => (
          <div key={s.area}>
            <div className="flex justify-between text-sm font-bold text-[#0b1530]">
              <span>{AREAS[s.area].label}</span>
              <span>
                {s.yes}/{s.total}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-[#0b1530]" style={{ width: `${s.ratio * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-orange-600/10 p-6">
        <p className={label}>Your biggest opportunity: {AREAS[weakest.area].label}</p>
        <p className="mt-3 text-lg leading-relaxed text-slate-700">{AREAS[weakest.area].focus}</p>
      </div>

      <div className="mt-10 border-t border-slate-200 pt-8">
        <h4 className="text-2xl font-extrabold text-[#0b1530]">Want your full profile by email?</h4>
        {emailSent ? (
          <p className="mt-4 rounded-lg bg-green-50 p-4 font-medium text-green-700">
            Done. Check your inbox for your profile.
          </p>
        ) : (
          <form onSubmit={handleEmail} className="mt-4 space-y-4">
            <input
              className={inputClass}
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <label className="flex items-start gap-3 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={newsletter}
                onChange={(e) => setNewsletter(e.target.checked)}
                className="mt-1 h-4 w-4 accent-orange-600"
              />
              Yes, send me the Limitless Moves newsletter on building a career and business on your
              own terms. Unsubscribe anytime.
            </label>
            <p className="text-xs text-slate-500">
              We use your email to send your results. See our{' '}
              <Link href="/privacy" className="underline">
                privacy policy
              </Link>
              .
            </p>
            <button
              type="submit"
              className="w-full rounded-full bg-orange-600 px-6 py-4 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-700"
            >
              Email me my profile
            </button>
          </form>
        )}
        <button
          type="button"
          onClick={retake}
          className="mt-6 text-sm font-semibold text-slate-500 underline hover:text-orange-700"
        >
          Retake the quiz
        </button>
      </div>
    </div>
  );
}

export default function QuizPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <Header />
      <main className="bg-white text-slate-800">
        {/* 1. HERO */}
        <section className="bg-white">
          <div className="mx-auto max-w-5xl px-4 pb-16 pt-14 text-center sm:px-6 lg:pb-24 lg:pt-24">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <p className={label}>The Ownership Readiness Quiz</p>
              <h1 className={`${display} mt-5 text-5xl text-[#0b1530] sm:text-7xl lg:text-8xl`}>
                Are you ready to leave your <span className="text-orange-600">9 to 5?</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600 sm:text-xl">
                Answer 12 honest questions and find out where you stand today, and what to focus on next.
              </p>
              <div className="mt-9">
                <ButtonLink href="#quiz">Start the quiz</ButtonLink>
              </div>
              <p className="mt-6 text-sm text-slate-500">Free. About 5 minutes. See your result straight away.</p>
            </motion.div>
          </div>
        </section>

        {/* 2. WHY THIS QUIZ */}
        <section className={`${NAVY} text-white`}>
          <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 md:py-28">
            <Reveal>
              <h2 className={`${display} text-4xl sm:text-6xl`}>
                Excitement is <span className="text-orange-500">not a strategy.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 grid gap-8 text-lg leading-relaxed text-slate-300 md:grid-cols-2">
              <p>
                You may have a business idea you cannot stop thinking about, or a side income that is starting
                to grow. You may be sure you want more, and still unsure if now is the right time.
              </p>
              <p>
                This quiz does not tell you to quit, and it does not tell you to stay. It shows you how ready
                you are across the five areas that matter most, so you can decide from evidence, not
                frustration.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 3. WHAT YOU WILL FIND OUT */}
        <section className="bg-stone-100">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
            <Reveal>
              <h2 className={`${display} text-4xl text-[#0b1530] sm:text-6xl`}>In five minutes, you will see:</h2>
            </Reveal>
            <div className="mt-12 border-t-2 border-[#0b1530]">
              {[
                ['Your readiness profile', 'Not Quite Yet, Almost Ready, or Ready to Own It.'],
                ['Your score in five areas', 'Finances, business viability, mindset, support systems and timing.'],
                ['Your biggest opportunity', 'The one area to focus on first.'],
                ['Your next step', 'Where to go in the book and what to do next.'],
              ].map(([title, text], i) => (
                <Reveal key={title} delay={i * 0.06}>
                  <div className="grid items-baseline gap-2 border-b border-slate-300 py-7 md:grid-cols-12 md:gap-4">
                    <h3 className="text-xl font-extrabold text-[#0b1530] md:col-span-5 md:text-2xl">{title}</h3>
                    <p className="text-lg leading-relaxed text-slate-600 md:col-span-7">{text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <Reveal>
            <h2 className={`${display} text-center text-4xl text-[#0b1530] sm:text-6xl`}>How it works</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              ['Answer 12 questions.', 'Each is a simple Yes or Not yet.'],
              ['See your result straight away.', 'No sign-up needed to see your profile.'],
              [
                'Get your full profile by email.',
                'Optional. We will send your results, so you can revisit them and retake the quiz each quarter.',
              ],
            ].map(([title, text], i) => (
              <Reveal key={title} delay={i * 0.08}>
                <div className="h-full border-t-4 border-orange-600 bg-stone-50 p-6">
                  <p className="text-sm font-bold text-orange-600">Step {i + 1}</p>
                  <h3 className="mt-2 text-xl font-extrabold text-[#0b1530]">{title}</h3>
                  <p className="mt-3 text-slate-600">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 5. WHO IT IS FOR */}
        <section className="bg-stone-100">
          <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 md:py-28">
            <Reveal>
              <h2 className={`${display} text-4xl text-[#0b1530] sm:text-6xl`}>This quiz is for you if:</h2>
            </Reveal>
            <ul className="mt-10 space-y-4">
              {[
                'You are employed, earning well, and seriously thinking about full-time entrepreneurship',
                'You have a business idea, a side hustle, or a skill you want to build on',
                'You want an honest assessment, not just encouragement',
                'You are facing a change, such as redundancy or a gap between jobs, and weighing ownership as your next step',
              ].map((t, i) => (
                <Reveal key={t} delay={i * 0.06}>
                  <li className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-600 text-white">
                      <Check className="h-4 w-4" />
                    </span>
                    <span className="text-lg text-slate-700">{t}</span>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* 6 + 7. THE QUIZ AND RESULT */}
        <section id="quiz" className="scroll-mt-20 bg-orange-600">
          <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 md:py-24">
            <Reveal className="mb-10 text-center">
              <h2 className={`${display} text-4xl text-[#0b1530] sm:text-6xl`}>Take the quiz</h2>
              <p className="mt-3 text-lg font-medium text-[#0b1530]/80">Answer for where you are today, not where you hope to be.</p>
            </Reveal>
            <Quiz />
          </div>
        </section>

        {/* 8. WHAT TO DO NEXT */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <Reveal className="text-center">
            <h2 className={`${display} text-4xl text-[#0b1530] sm:text-6xl`}>
              A snapshot, <span className="text-orange-600">not a verdict.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
              Your result shows where you are today. Retake the quiz each quarter and watch your answers
              change.
            </p>
            <p className="mt-8 text-xl font-extrabold text-[#0b1530]">Want to go deeper?</p>
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col rounded-3xl bg-stone-100 p-8">
                <h3 className="text-2xl font-extrabold text-[#0b1530]">Read the book</h3>
                <p className="mt-3 flex-1 text-slate-600">
                  <em>Before You Quit: The 9 to 5 to Ownership Transition Plan</em> gives you the full plan,
                  chapter by chapter, with a section for each area you scored. Releasing {BOOK_RELEASE}.
                </p>
                <div className="mt-6">
                  <ButtonLink href={PREORDER_URL}>Pre-order now</ButtonLink>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col rounded-3xl bg-stone-100 p-8">
                <h3 className="text-2xl font-extrabold text-[#0b1530]">Get a personalised assessment</h3>
                <p className="mt-3 flex-1 text-slate-600">
                  Work with Ruky one to one to look at your own finances, idea, and timing, and leave with a
                  clear roadmap.
                </p>
                <div className="mt-6">
                  <ButtonLink href={CONSULT_URL} variant="navy">
                    Book a consultation
                  </ButtonLink>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 9. ABOUT RUKY */}
        <section className={`${NAVY} text-white`}>
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-5 md:py-24">
            <Reveal className="mx-auto w-full max-w-xs md:col-span-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-orange-600">
                <Image
                  src={profileImg}
                  alt="Rukayat Alabi"
                  fill
                  sizes="(min-width: 768px) 320px, 80vw"
                  className="object-cover object-top"
                />
              </div>
            </Reveal>
            <Reveal delay={0.1} className="md:col-span-3">
              <h2 className={`${display} text-4xl sm:text-5xl`}>
                About <span className="text-orange-500">Ruky</span>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-slate-300">
                Rukayat “Ruky” Alabi is the author of <em>Before You Quit</em> and{' '}
                <em>Limitless and Thriving</em>, and the founder and CEO of RKY Group. After twelve years in
                international banking, she built her businesses and passive income before leaving full-time
                employment. She created this quiz to help ambitious professionals decide from evidence, not
                pressure.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 10. FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 md:py-28">
          <Reveal>
            <h2 className={`${display} text-center text-4xl text-[#0b1530] sm:text-6xl`}>
              Frequently asked questions
            </h2>
          </Reveal>
          <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-bold text-[#0b1530] hover:text-orange-600"
                  >
                    {f.q}
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-orange-600 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <motion.div
                    initial={false}
                    animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="pb-5 leading-relaxed text-slate-600">{f.a}</p>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 11. FINAL CALL TO ACTION */}
        <section className={`${NAVY} text-white`}>
          <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 md:py-24">
            <Reveal>
              <h2 className={`${display} text-5xl sm:text-7xl`}>
                Your exit deserves <span className="text-orange-500">a plan.</span>
              </h2>
              <p className="mt-5 text-xl font-bold text-slate-300">Find out where you stand today.</p>
              <div className="mt-9">
                <ButtonLink href="#quiz" variant="light">
                  Start the quiz
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
