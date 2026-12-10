import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import { Logo } from "@/components/brand/Logo";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import type { SiteSettingsMap } from "@/types/database";

export function SiteFooter({ settings }: { settings: SiteSettingsMap }) {
  const year = new Date().getFullYear();
  const hasContactInfo = Boolean(
    settings.contact.email ||
      settings.contact.phone ||
      settings.contact.address
  );

  return (
    <footer className="community-footer bg-forest-deep text-ivory mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <Logo variant="horizontal" tone="light" iconSize={40} />
            </Link>
            <p className="text-sm leading-relaxed text-ivory/80 max-w-sm">
              {settings.footer.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {settings.social.instagram ? (
                <a
                  href={settings.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow Roots to Wings Club on Instagram"
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-ivory hover:bg-white/15 transition-colors"
                >
                  <InstagramIcon className="h-4 w-4 text-terracotta" />
                  <span>{settings.social.instagramHandle || "Instagram"}</span>
                </a>
              ) : null}
              {settings.social.facebook ? (
                <a
                  href={settings.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-ivory/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-ivory hover:bg-white/15 transition-colors"
                >
                  Facebook
                </a>
              ) : null}
              {settings.social.youtube ? (
                <a
                  href={settings.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-ivory/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-ivory hover:bg-white/15 transition-colors"
                >
                  YouTube
                </a>
              ) : null}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold  text-sage">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/85">
              <li>
                <Link href="/" className="hover:text-ivory transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-ivory transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/events"
                  className="hover:text-ivory transition-colors"
                >
                  Our Events
                </Link>
              </li>
              <li>
                <Link
                  href="/impact"
                  className="hover:text-ivory transition-colors"
                >
                  Our Impact
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="hover:text-ivory transition-colors"
                >
                  Gallery
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-ivory transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold  text-sage">
              Connect
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-ivory/85">
              {hasContactInfo ? (
                <>
                  {settings.contact.email ? (
                    <li className="flex items-start gap-2.5">
                      <Mail className="h-4 w-4 mt-0.5 shrink-0 text-terracotta" />
                      <a
                        href={`mailto:${settings.contact.email}`}
                        className="hover:text-ivory break-all"
                      >
                        {settings.contact.email}
                      </a>
                    </li>
                  ) : null}
                  {settings.contact.phone ? (
                    <li className="flex items-start gap-2.5">
                      <Phone className="h-4 w-4 mt-0.5 shrink-0 text-terracotta" />
                      <a
                        href={`tel:${settings.contact.phone}`}
                        className="hover:text-ivory"
                      >
                        {settings.contact.phone}
                      </a>
                    </li>
                  ) : null}
                  {settings.contact.address ? (
                    <li className="flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-terracotta" />
                      <span>{settings.contact.address}</span>
                    </li>
                  ) : null}
                </>
              ) : (
                <li>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 text-ivory/85 hover:text-ivory underline underline-offset-4"
                  >
                    Write to us
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-xl font-medium text-ivory">
              {settings.footer.newsletterHeading}
            </h3>
            <p className="mt-2 text-sm text-ivory/75">
              {settings.footer.newsletterSubtext}
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-ivory/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/70">
          <p>
            © {year} {settings.footer.copyrightName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="hover:text-ivory transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/admin"
              className="hover:text-ivory transition-colors"
            >
              Organizer Portal
            </Link>
          </div>
        </div>
      </div>
    <div className="photo-credits editorial-container" data-credits>
        Photography stand-ins: <a href="https://commons.wikimedia.org/wiki/File:%D7%99%D7%93%D7%99%D7%99%D7%9D_%D7%A9%D7%9C_%D7%99%D7%9C%D7%93%D7%99%D7%9D_%D7%A2%D7%9C_%D7%99%D7%93_%D7%A9%D7%9C_%D7%A1%D7%91%D7%AA%D7%90.jpg">Hlmb</a> (CC BY-SA 4.0). Sapling photograph: <a href="/images/placeholders/CREDITS.md">Unsplash</a>. These are not photographs of club events.
      </div></footer>
  );
}
