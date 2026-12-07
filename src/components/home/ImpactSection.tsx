import { CountUp, FadeIn } from "@/components/motion/MotionPrimitives";
import { Badge } from "@/components/ui/Badge";
import type { ImpactStatRow } from "@/types/database";

export function ImpactSection({ stats }: { stats: ImpactStatRow[] }) {
  return (
    <section className="py-20 sm:py-24 bg-forest text-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage">
            Our Impact
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ivory">
            Growing a Kinder, Closer Community
          </h2>
        </FadeIn>

        {stats.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <FadeIn key={stat.id} delay={0.07 * idx}>
                <div className="h-full rounded-3xl border border-ivory/15 bg-white/5 p-7">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-4xl sm:text-5xl font-semibold text-honey">
                      <CountUp value={stat.value} suffix={stat.suffix} />
                    </p>
                    {stat.is_sample ? (
                      <Badge tone="honey">Sample</Badge>
                    ) : null}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-ivory">
                    {stat.label}
                  </h3>
                  {stat.description ? (
                    <p className="mt-2 text-sm text-ivory/75 leading-relaxed">
                      {stat.description}
                    </p>
                  ) : null}
                </div>
              </FadeIn>
            ))}
          </div>
        ) : (
          <FadeIn className="mt-10 rounded-3xl border border-ivory/15 bg-white/5 p-8 sm:p-10 max-w-3xl">
            <h3 className="font-display text-2xl font-medium text-ivory">
              Our story is just beginning — rooted in every smile we gather.
            </h3>
            <p className="mt-3 text-base leading-relaxed text-ivory/80">
              We publish only real, verified milestones from our gatherings. As
              Roots to Wings Club hosts more seasonal experiences, verified
              community numbers will appear right here.
            </p>
          </FadeIn>
        )}
      </div>
    </section>
  );
}
