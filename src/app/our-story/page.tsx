import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CountUp } from "@/components/count-up";
import { DeepBackdrop, ExploreMore, FeatureHero, LiveEyebrow } from "@/components/feature-page";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section";
import { LogoMark } from "@/components/wordmark";
import { ArrowRight, Leaf, Shield, Spark, Wave } from "@/components/icons";
import { process, getPost } from "@/lib/content";
import { philosophy } from "@/lib/learn";

/**
 * Our story — one page for everything that used to be split across Our story,
 * About us and Meet the Doctor Bird. /about and /doctor-bird redirect here
 * (see next.config.ts).
 */

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Sea Moss Me grew out of a Caribbean tradition: wildcrafted Jamaican sea moss, prepared by hand, blended whole and made fresh in small batches — and the Doctor Bird on every jar.",
  alternates: { canonical: "/our-story" },
};

const story = [
  {
    icon: Leaf,
    title: "Wild-harvested in Jamaica",
    copy: "Hand-picked from the rocks along Jamaica's coastline, where it grows naturally in clean, mineral-rich seawater. Never farmed, never pool-grown.",
  },
  {
    icon: Spark,
    title: "Whole food, nothing added",
    copy: "We blend whole sea moss with real fruits, herbs and roots. No syrups, no concentrates, no artificial colours — just ingredients you can recognise.",
  },
  {
    icon: Wave,
    title: "Fresh, small-batch quality",
    copy: "Every batch is made in small quantities and carefully watched from start to finish, so each jar reaches you fresh and at its best.",
  },
];

const values = [
  {
    icon: Leaf,
    title: "Wildcrafted or nothing",
    copy: "We only buy moss cut by hand from open rock. Pool-grown moss is cheaper and we have never once been tempted.",
  },
  {
    icon: Shield,
    title: "Nothing hidden",
    copy: "Every ingredient is on the label in plain words. If you cannot pronounce it, it is not in the jar.",
  },
  {
    icon: Spark,
    title: "Made in small batches",
    copy: "We make what we can sell fresh. It limits how fast we grow, and that is a trade we are happy with.",
  },
  {
    icon: Wave,
    title: "Rooted in Jamaica",
    copy: "The moss, the fruit and the hands that harvest both come from the same island. That is the whole supply chain.",
  },
];

/** Figures taken from the copy: Jamaica only, under six grams, ~80 wingbeats a second. */
const facts = [
  { to: 1, prefix: "", unit: "island", label: "on earth where it lives — Jamaica", tag: "Range" },
  { to: 6, prefix: "<", unit: "grams", label: "is all it weighs", tag: "Weight" },
  { to: 80, prefix: "~", unit: "/ sec", label: "wingbeats, every second", tag: "Wingbeat" },
];

/** The long-form pieces live on the blog — this page just points at them. */
const reading = [
  "the-doctor-bird",
  "how-our-sea-moss-is-harvested",
  "what-sea-moss-is-good-for",
];

export default function OurStoryPage() {
  const posts = reading.map((slug) => getPost(slug)!).filter(Boolean);

  return (
    <>
      <FeatureHero
        eyebrow="Our story"
        title={
          <>
            A Jamaican tradition, <span className="text-flame-400">kept intact</span>
          </>
        }
        copy="Long before the world called it a superfood, sea moss was a staple in Caribbean homes. Sea Moss Me grew out of that same tradition — prepared by hand for family, with sea moss from the same Jamaican coastline it still comes from today. We now make it for far more people, but the source, the method and the standard have not changed."
      >
        <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-2">
          {[
            { href: "#why", label: "Why we exist" },
            { href: "#doctor-bird", label: "The Doctor Bird" },
            { href: "#values", label: "Our rules" },
            { href: "#process", label: "How it's made" },
          ].map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full border border-sand-50/20 px-4 py-2 text-sm font-semibold text-sand-50/85 transition hover:border-flame-400 hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </FeatureHero>

      {/* ---------------- Where it comes from ---------------- */}
      <section className="relative isolate overflow-hidden bg-abyss-950 py-24 text-sand-50 sm:py-28">
        <DeepBackdrop />
        <div className="container-page grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative aspect-4/5 overflow-hidden rounded-2xl border border-sand-50/10 sm:aspect-square">
              <Image
                src="/images/origin.jpg"
                alt="Hands lifting wildcrafted sea moss from clear water on the Jamaican coast"
                width={1600}
                height={1067}
                priority
                sizes="(min-width: 1024px) 46vw, 92vw"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(to_top,rgba(3,51,58,0.92),rgba(3,51,58,0.05)_55%)]"
              />
              <div className="absolute inset-x-0 bottom-0 p-8">
                <p className="font-display text-2xl text-sand-50 italic">
                  &ldquo;Real ingredients. No shortcuts.&rdquo;
                </p>
                <p className="mt-2 font-mono text-[11px] tracking-[0.2em] text-flame-300 uppercase">
                  Our family standard since day one
                </p>
              </div>
            </div>
          </Reveal>

          <ul className="space-y-5">
            {story.map(({ icon: Icon, title, copy }, i) => (
              <Reveal
                key={title}
                as="li"
                delay={i * 90}
                className="flex gap-5 rounded-2xl border border-sand-50/10 bg-sand-50/[0.04] p-6 transition-colors duration-500 hover:border-flame-400/40"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-flame-500 text-white shadow-[0_10px_24px_-8px_rgba(255,111,60,0.9)]">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-sand-100/45 uppercase">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="mt-1 font-sans text-lg font-semibold tracking-normal">{title}</h2>
                  <p className="mt-1.5 leading-relaxed text-sand-100/75">{copy}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- Philosophy ---------------- */}
      <section id="why" className="scroll-mt-24 py-20 sm:py-24">
        <div className="container-page grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <SectionHeading eyebrow="Why we exist" title={philosophy.headline} />
          <Reveal delay={90} className="space-y-5 text-[1.0625rem] leading-[1.85] text-white">
            {philosophy.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p>
              That belief is rooted in Jamaica — in its people, its traditions, and two symbols we
              put on every jar: a bird found nowhere else on the planet, and a sea vegetable that
              has quietly sustained Caribbean households for generations.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------------- The Doctor Bird ---------------- */}
      <section
        id="doctor-bird"
        className="relative isolate scroll-mt-24 overflow-hidden bg-[linear-gradient(180deg,var(--color-abyss-800)_0%,var(--color-abyss-950)_100%)] py-24 text-sand-50 sm:py-28"
      >
        <DeepBackdrop />
        <div className="container-page">
          <div className="grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal className="relative text-center lg:text-left">
              <div
                aria-hidden
                className="absolute top-1/2 left-1/2 -z-10 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-flame-500/25 blur-3xl lg:left-[40%]"
              />
              <LogoMark tone="light" className="animate-float mx-auto h-56 lg:mx-0 lg:h-72" />
            </Reveal>

            <div>
              <LiveEyebrow>The bird on every jar</LiveEyebrow>
              <h2 className="mt-5 text-4xl leading-[1.06] sm:text-5xl lg:text-6xl">
                Meet the <span className="text-flame-400">Doctor Bird</span>
              </h2>
              <p className="mt-7 max-w-2xl text-lg leading-relaxed text-sand-100/80 sm:text-xl">
                The hummingbird on our label is found nowhere else on earth but Jamaica — the same
                island, the same coastline our sea moss is cut from. It weighs less than six grams
                and beats its wings around eighty times a second.
              </p>
              <p className="mt-5 max-w-2xl leading-[1.8] text-sand-100/75">
                Small, precise, and unmistakably itself. Nothing wasted, nothing added, everything
                working. That is the standard we hold our jars to, and it is why the bird is on
                every one of them.
              </p>
              <Link
                href="/blog/the-doctor-bird"
                className="mt-8 inline-flex items-center gap-2 font-semibold text-flame-300"
              >
                <span className="link-underline">Read its story</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <ul className="mt-16 grid gap-5 md:grid-cols-3">
            {facts.map((f, i) => (
              <Reveal
                key={f.tag}
                as="li"
                delay={i * 100}
                className="rounded-2xl border border-sand-50/10 bg-sand-50/[0.03] p-7 transition-colors duration-500 hover:border-flame-400/40"
              >
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-sand-100/45 uppercase">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{f.tag}</span>
                </div>
                <p className="mt-6 bg-[linear-gradient(120deg,var(--color-flame-400),var(--color-gold-400))] bg-clip-text text-6xl font-light tracking-tight text-transparent">
                  {f.prefix}
                  <CountUp to={f.to} duration={1800} delay={200 + i * 150} />
                  <span className="ml-2 text-xl text-sand-100/60">{f.unit}</span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-sand-100/75">{f.label}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- Values ---------------- */}
      <section id="values" className="surface-coral-alt scroll-mt-24 py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="What we stand on"
            title="Four rules we don't bend"
            align="center"
          />
          <ul className="mt-14 grid gap-6 sm:grid-cols-2">
            {values.map((v, i) => (
              <Reveal key={v.title} as="li" delay={i * 80} className="card flex gap-5 p-8">
                <span
                  className={`grid size-12 shrink-0 place-items-center rounded-full ${
                    i % 2 === 0 ? "bg-flame-100 text-flame-600" : "bg-reef-100/12 text-reef-600"
                  }`}
                >
                  <v.icon className="size-6" />
                </span>
                <div>
                  <h3 className="text-xl">{v.title}</h3>
                  <p className="mt-2 leading-relaxed text-abyss-800/70">{v.copy}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------- Process ---------------- */}
      <section id="process" className="scroll-mt-24 py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="How it's made"
            title="Four steps, no industrial shortcuts"
            copy="Cut by hand from open rock on the south coast, dried in sun and salt wind, rinsed and soaked in spring water, blended whole in batches one person can watch."
            align="center"
          />
          <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {process.map((step, i) => (
              <Reveal key={step.step} as="li" delay={i * 90} className="card p-7">
                <span className="font-display text-4xl text-flame-500">{step.step}</span>
                <h3 className="mt-4 text-lg">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-abyss-800/70">{step.copy}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-10 text-center">
            <Link href="/blog/how-our-sea-moss-is-harvested" className="btn btn-ghost-light">
              How it&apos;s harvested, in full <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------------- Read more ---------------- */}
      <section className="surface-coral-alt py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Keep reading"
            title="The longer versions live on the blog"
            copy="We would rather explain things properly than cram them onto one page."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {posts.map((post, i) => (
              <Reveal key={post.slug} delay={i * 80} className="h-full">
                <Link
                  href={`/blog/${post.slug}`}
                  className="card group flex h-full flex-col p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
                >
                  <p className="eyebrow text-flame-600">{post.category}</p>
                  <h3 className="mt-4 text-xl leading-snug">{post.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-abyss-800/70">{post.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-reef-600">
                    Read it
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <Link href="/blog" className="btn btn-light">
              Visit the blog <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      <ExploreMore current="/our-story" />
    </>
  );
}
