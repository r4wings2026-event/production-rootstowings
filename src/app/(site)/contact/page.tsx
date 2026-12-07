import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import { ContactForm } from "@/components/contact/ContactForm";
import { getSettings } from "@/lib/data/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Roots to Wings Club for event inquiries, collaborations, or community questions.",
};

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <section className="py-16 sm:py-24 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
            Get in Touch
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-forest-deep">
            We&apos;d Love to Hear From You
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            {settings.contact.note}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-sage/35 bg-paper/75 p-7 sm:p-8 space-y-6">
              <h2 className="font-display text-2xl font-semibold text-forest-deep">
                Club Details
              </h2>

              <div className="space-y-4 text-sm text-charcoal">
                {settings.contact.email ? (
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-terracotta-deep mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-muted">Email</p>
                      <a
                        href={`mailto:${settings.contact.email}`}
                        className="font-medium text-forest hover:underline"
                      >
                        {settings.contact.email}
                      </a>
                    </div>
                  </div>
                ) : null}

                {settings.contact.phone ? (
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-terracotta-deep mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-muted">Phone</p>
                      <a
                        href={`tel:${settings.contact.phone}`}
                        className="font-medium text-forest hover:underline"
                      >
                        {settings.contact.phone}
                      </a>
                    </div>
                  </div>
                ) : null}

                {settings.contact.address ? (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-terracotta-deep mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-muted">Community Hub</p>
                      <p>{settings.contact.address}</p>
                    </div>
                  </div>
                ) : null}

                {settings.contact.hours ? (
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-terracotta-deep mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-muted">Hours</p>
                      <p>{settings.contact.hours}</p>
                    </div>
                  </div>
                ) : null}

                {settings.social.instagram ? (
                  <div className="flex items-start gap-3">
                    <InstagramIcon className="h-5 w-5 text-terracotta-deep mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-muted">Instagram</p>
                      <a
                        href={settings.social.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-forest hover:underline"
                      >
                        {settings.social.instagramHandle ||
                          "@roots_to_wings_club"}
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-sage/35 bg-white p-7 sm:p-10 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-2xl font-semibold text-forest-deep mb-6">
                Send a Note
              </h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
