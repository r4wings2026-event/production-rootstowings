export type AdminRole = "owner" | "editor" | "viewer";
export type EventStatus = "draft" | "published" | "completed";
export type RegistrationStatus =
  | "confirmed"
  | "waitlisted"
  | "cancelled"
  | "attended";
export type RegistrantType = "self" | "guardian";
export type PaymentStatus = "not_required" | "pending" | "paid" | "refunded";
export type RegistrationQuestionType =
  | "text"
  | "textarea"
  | "select"
  | "checkbox"
  | "number";

export interface RegistrationQuestion {
  id: string;
  label: string;
  type: RegistrationQuestionType;
  required: boolean;
  options?: string[];
  help?: string;
}

export interface ParticipantDetail {
  name: string;
  age?: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  created_at: string;
  updated_at: string;
}

export interface EventCategoryRow {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  image_path: string | null;
  color: string;
  show_on_homepage: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface EventRow {
  id: string;
  title: string;
  slug: string;
  category_id: string | null;
  short_description: string;
  description: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  timezone: string;
  venue: string;
  location: string;
  map_url: string | null;
  cover_image_path: string | null;
  cover_image_alt: string;
  activities: string[];
  highlights: string[];
  who_can_attend: string;
  registration_info: string;
  whatsapp_group_url: string | null;
  organizer_name: string;
  organizer_email: string;
  organizer_phone: string;
  registration_enabled: boolean;
  registration_opens_at: string | null;
  registration_closes_at: string | null;
  max_attendees: number | null;
  allow_waitlist: boolean;
  is_child_event: boolean;
  registration_questions: RegistrationQuestion[];
  seats_taken: number;
  status: EventStatus;
  publish_at: string | null;
  published_at: string | null;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  price_cents: number | null;
  currency: string;
  is_sample: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventWithCategory extends EventRow {
  category: EventCategoryRow | null;
}

export interface EventImageRow {
  id: string;
  event_id: string | null;
  category_id: string | null;
  storage_path: string;
  thumb_path: string | null;
  width: number | null;
  height: number | null;
  blur_data_url: string | null;
  caption: string;
  alt_text: string;
  taken_on: string | null;
  sort_order: number;
  is_published: boolean;
  show_in_gallery: boolean;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryImageWithEvent extends EventImageRow {
  event: {
    id: string;
    title: string;
    slug: string;
    event_date: string;
  } | null;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface RegistrationRow {
  id: string;
  event_id: string;
  full_name: string;
  email: string;
  email_normalized: string;
  phone: string;
  attendees_count: number;
  registrant_type: RegistrantType;
  participants: ParticipantDetail[];
  answers: Record<string, string | boolean | number>;
  status: RegistrationStatus;
  admin_notes: string;
  consent: boolean;
  payment_status: PaymentStatus;
  amount_cents: number | null;
  reference_code: string;
  created_at: string;
  updated_at: string;
}

export interface RegistrationWithEvent extends RegistrationRow {
  event: {
    id: string;
    title: string;
    slug: string;
    event_date: string;
    max_attendees: number | null;
  } | null;
}

export interface TestimonialRow {
  id: string;
  quote: string;
  author_name: string;
  author_relation: string;
  photo_path: string | null;
  event_id: string | null;
  is_published: boolean;
  sort_order: number;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface ImpactStatRow {
  id: string;
  label: string;
  value: number;
  suffix: string;
  description: string;
  sort_order: number;
  is_published: boolean;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface InstagramPostRow {
  id: string;
  image_path: string;
  permalink: string;
  caption: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface NewsletterSubscriberRow {
  id: string;
  email: string;
  email_normalized: string;
  source: string;
  created_at: string;
}

export interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface SiteSettingsMap {
  hero: {
    eyebrow: string;
    headline: string;
    subtext: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    image: string;
    imageAlt: string;
  };
  purpose: {
    eyebrow: string;
    headline: string;
    body: string;
    image: string;
    imageAlt: string;
    pillars: Array<{
      title: string;
      description: string;
    }>;
  };
  about: {
    headline: string;
    lead: string;
    story: string;
    image: string;
    imageAlt: string;
  };
  mission: {
    missionTitle: string;
    missionBody: string;
    visionTitle: string;
    visionBody: string;
    values: Array<{
      title: string;
      description: string;
    }>;
  };
  contact: {
    email: string;
    phone: string;
    address: string;
    hours: string;
    note: string;
  };
  social: {
    instagram: string;
    instagramHandle: string;
    facebook: string;
    youtube: string;
    whatsapp: string;
  };
  cta: {
    headline: string;
    subtext: string;
    primaryLabel: string;
    secondaryLabel: string;
  };
  footer: {
    description: string;
    copyrightName: string;
    newsletterHeading: string;
    newsletterSubtext: string;
  };
  privacy: {
    title: string;
    lastUpdated: string;
    body: string;
  };
  seo: {
    siteTitle: string;
    siteDescription: string;
  };
  instagram: {
    heading: string;
    subtext: string;
    handle: string;
    profileUrl: string;
  };
}
