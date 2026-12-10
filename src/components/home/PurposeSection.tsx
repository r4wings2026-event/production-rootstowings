import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import { publicImageUrl } from "@/lib/utils/images";
import type { SiteSettingsMap } from "@/types/database";

export function PurposeSection({ purpose }: { purpose: SiteSettingsMap["purpose"] }) {
  return (
    <section className="purpose-section">
      <div className="editorial-container purpose-layout">
        <figure className="purpose-image" data-slot="purpose" data-alt="Hands creating or planting together during a club activity">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={publicImageUrl(purpose.image, PLACEHOLDER_IMAGES.purpose)} alt={purpose.imageAlt || "Hands caring for a young sapling"} loading="lazy" width={800} height={1000} />
        </figure>
        <div className="purpose-copy">
          <h2>{purpose.headline}</h2>
          <p className="purpose-lead">{purpose.body}</p>
          <div className="purpose-pillars">
            {(purpose.pillars || []).map((pillar) => (
              <div key={pillar.title}><h3>{pillar.title}</h3><p>{pillar.description}</p></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
