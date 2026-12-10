import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { publicImageUrl } from "@/lib/utils/images";
import type { EventCategoryRow } from "@/types/database";

export function AudiencesSection({ categories }: { categories: EventCategoryRow[] }) {
  if (!categories.length) return null;
  return (
    <section className="audience-section">
      <div className="editorial-container">
        <div className="audience-heading"><h2>A place for every<br />chapter of life.</h2><p>Children, families, elders.<br />Different journeys, one community.</p></div>
        <div className="audience-index">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/events?category=${encodeURIComponent(cat.slug)}`} className="audience-entry">
              {cat.image_path && !cat.image_path.includes("/placeholders/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={publicImageUrl(cat.image_path)} alt={cat.name} loading="lazy" width={160} height={120} />
              ) : null}
              <div className="audience-title"><span>{cat.tagline}</span><h3>{cat.name}</h3></div>
              <p>{cat.description}</p><ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
        <p className="audience-note">Have another community in mind? <Link href="/contact">Reach out to collaborate with us</Link>.</p>
      </div>
    </section>
  );
}
