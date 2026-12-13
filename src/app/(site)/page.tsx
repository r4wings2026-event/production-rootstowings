import { AudiencesSection } from "@/components/home/AudiencesSection";
import { ClosingCtaSection } from "@/components/home/ClosingCtaSection";
import { HeroSection } from "@/components/home/HeroSection";
import { ImpactSection } from "@/components/home/ImpactSection";
import { InstagramSection } from "@/components/home/InstagramSection";
import { MemoriesSection } from "@/components/home/MemoriesSection";
import { PurposeSection } from "@/components/home/PurposeSection";
import { TestimonialsCarousel } from "@/components/home/TestimonialsCarousel";
import { UpcomingEventsSection } from "@/components/home/UpcomingEventsSection";
import { getCategories, getHomepageCategories } from "@/lib/data/categories";
import {
  getImpactStats,
  getInstagramFeed,
  getTestimonials,
} from "@/lib/data/community";
import { getUpcomingEvents } from "@/lib/data/events";
import { getGalleryImages } from "@/lib/data/gallery";
import { getSettings } from "@/lib/data/settings";

export const revalidate = 60;

export default async function HomePage() {
  const [
    settings,
    homepageCategories,
    allCategories,
    upcomingEvents,
    galleryImages,
    impactStats,
    testimonials,
    instagramFeed,
  ] = await Promise.all([
    getSettings(),
    getHomepageCategories(),
    getCategories(),
    getUpcomingEvents({ limit: 9 }),
    getGalleryImages({ limit: 9 }),
    getImpactStats(),
    getTestimonials(),
    getInstagramFeed(),
  ]);

  return (
    <div className="cinematic-home">
      <HeroSection hero={settings.hero} />
      <PurposeSection purpose={settings.purpose} />
      <AudiencesSection categories={homepageCategories} />
      <UpcomingEventsSection
        events={upcomingEvents}
        categories={allCategories}
        instagramUrl={settings.social.instagram}
      />
      <MemoriesSection images={galleryImages} />
      <ImpactSection stats={impactStats} />
      <TestimonialsCarousel testimonials={testimonials} />
      <InstagramSection items={instagramFeed} settings={settings} />
      <ClosingCtaSection cta={settings.cta} />
    </div>
  );
}
