"use client";

import * as React from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { SingleImageUploader } from "@/components/admin/ImageUploader";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input, Textarea } from "@/components/ui/FormInputs";
import { cn } from "@/lib/utils/cn";
import { saveSiteSetting } from "@/server/actions/cms";
import type { SiteSettingsMap } from "@/types/database";

const TABS = [
  { key: "hero", label: "Hero" },
  { key: "purpose", label: "Purpose" },
  { key: "about", label: "About Us" },
  { key: "mission", label: "Mission & Vision" },
  { key: "contact", label: "Contact" },
  { key: "social", label: "Social Links" },
  { key: "cta", label: "Closing CTA" },
  { key: "footer", label: "Footer" },
  { key: "instagram", label: "Instagram" },
  { key: "privacy", label: "Privacy Policy" },
  { key: "seo", label: "SEO Defaults" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function ContentManagerClient({
  initialSettings,
  disabled,
}: {
  initialSettings: SiteSettingsMap;
  disabled?: boolean;
}) {
  const [settings, setSettings] = React.useState(initialSettings);
  const [activeTab, setActiveTab] = React.useState<TabKey>("hero");
  const [saving, setSaving] = React.useState(false);

  function updateKey<K extends keyof SiteSettingsMap>(
    key: K,
    patch: Partial<SiteSettingsMap[K]>
  ) {
    setSettings((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  }

  async function handleSave(key: keyof SiteSettingsMap) {
    setSaving(true);
    const res = await saveSiteSetting(
      key,
      settings[key] as unknown as Record<string, unknown>
    );
    setSaving(false);
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest-deep">
            Website Content
          </h1>
          <p className="mt-1 text-sm text-muted">
            Edit homepage copy, imagery, about story, contact info, social
            links, and privacy policy.
          </p>
        </div>

        <ButtonLink href="/admin/categories" variant="outline" size="md" className="shrink-0">
          Manage Audience Categories →
        </ButtonLink>
      </div>

      {/* Tab pills */}
      <div className="flex flex-wrap gap-2 border-b border-sage/30 pb-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
              activeTab === t.key
                ? "bg-forest text-ivory"
                : "bg-paper text-charcoal hover:bg-sage-soft/70"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="p-6 sm:p-8 space-y-5">
        {activeTab === "hero" ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <Field label="Eyebrow">
                  <Input
                    disabled={disabled}
                    value={settings.hero.eyebrow}
                    onChange={(e) =>
                      updateKey("hero", { eyebrow: e.target.value })
                    }
                  />
                </Field>
                <Field label="Headline">
                  <Input
                    disabled={disabled}
                    value={settings.hero.headline}
                    onChange={(e) =>
                      updateKey("hero", { headline: e.target.value })
                    }
                  />
                </Field>
                <Field label="Supporting Text">
                  <Textarea
                    rows={3}
                    disabled={disabled}
                    value={settings.hero.subtext}
                    onChange={(e) =>
                      updateKey("hero", { subtext: e.target.value })
                    }
                  />
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Primary CTA Label">
                    <Input
                      disabled={disabled}
                      value={settings.hero.primaryCtaLabel}
                      onChange={(e) =>
                        updateKey("hero", { primaryCtaLabel: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Secondary CTA Label">
                    <Input
                      disabled={disabled}
                      value={settings.hero.secondaryCtaLabel}
                      onChange={(e) =>
                        updateKey("hero", { secondaryCtaLabel: e.target.value })
                      }
                    />
                  </Field>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <p className="text-sm font-medium text-charcoal">Hero Image</p>
                <SingleImageUploader
                  value={settings.hero.image}
                  onChange={(path) =>
                    updateKey("hero", { image: path || "" })
                  }
                  purpose="settings"
                  disabled={disabled}
                  label="Upload Hero Photo"
                />
                <Field label="Hero Image Alt Text">
                  <Input
                    disabled={disabled}
                    value={settings.hero.imageAlt}
                    onChange={(e) =>
                      updateKey("hero", { imageAlt: e.target.value })
                    }
                  />
                </Field>
              </div>
            </div>
          </>
        ) : null}

        {activeTab === "purpose" ? (
          <div className="space-y-4">
            <Field label="Eyebrow">
              <Input
                disabled={disabled}
                value={settings.purpose.eyebrow}
                onChange={(e) =>
                  updateKey("purpose", { eyebrow: e.target.value })
                }
              />
            </Field>
            <Field label="Headline">
              <Input
                disabled={disabled}
                value={settings.purpose.headline}
                onChange={(e) =>
                  updateKey("purpose", { headline: e.target.value })
                }
              />
            </Field>
            <Field label="Mission Intro">
              <Textarea
                rows={3}
                disabled={disabled}
                value={settings.purpose.body}
                onChange={(e) => updateKey("purpose", { body: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <p className="text-sm font-medium text-charcoal mb-2">
                  Purpose Image
                </p>
                <SingleImageUploader
                  value={settings.purpose.image}
                  onChange={(path) =>
                    updateKey("purpose", { image: path || "" })
                  }
                  purpose="settings"
                  disabled={disabled}
                />
              </div>
              <Field label="Image Alt Text">
                <Input
                  disabled={disabled}
                  value={settings.purpose.imageAlt}
                  onChange={(e) =>
                    updateKey("purpose", { imageAlt: e.target.value })
                  }
                />
              </Field>
            </div>
          </div>
        ) : null}

        {activeTab === "about" ? (
          <div className="space-y-4">
            <Field label="Headline">
              <Input
                disabled={disabled}
                value={settings.about.headline}
                onChange={(e) =>
                  updateKey("about", { headline: e.target.value })
                }
              />
            </Field>
            <Field label="Lead Summary">
              <Textarea
                rows={2}
                disabled={disabled}
                value={settings.about.lead}
                onChange={(e) => updateKey("about", { lead: e.target.value })}
              />
            </Field>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-charcoal">
                Story
              </label>
              <RichTextEditor
                value={settings.about.story}
                onChange={(story) => updateKey("about", { story })}
                disabled={disabled}
              />
            </div>
            <div className="max-w-sm">
              <p className="text-sm font-medium text-charcoal mb-2">
                About Image
              </p>
              <SingleImageUploader
                value={settings.about.image}
                onChange={(path) => updateKey("about", { image: path || "" })}
                purpose="settings"
                disabled={disabled}
              />
            </div>
          </div>
        ) : null}

        {activeTab === "mission" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Mission Title">
                <Input
                  disabled={disabled}
                  value={settings.mission.missionTitle}
                  onChange={(e) =>
                    updateKey("mission", { missionTitle: e.target.value })
                  }
                />
              </Field>
              <Field label="Vision Title">
                <Input
                  disabled={disabled}
                  value={settings.mission.visionTitle}
                  onChange={(e) =>
                    updateKey("mission", { visionTitle: e.target.value })
                  }
                />
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Mission Statement">
                <Textarea
                  rows={4}
                  disabled={disabled}
                  value={settings.mission.missionBody}
                  onChange={(e) =>
                    updateKey("mission", { missionBody: e.target.value })
                  }
                />
              </Field>
              <Field label="Vision Statement">
                <Textarea
                  rows={4}
                  disabled={disabled}
                  value={settings.mission.visionBody}
                  onChange={(e) =>
                    updateKey("mission", { visionBody: e.target.value })
                  }
                />
              </Field>
            </div>
          </div>
        ) : null}

        {activeTab === "contact" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Contact Email">
                <Input
                  type="email"
                  disabled={disabled}
                  value={settings.contact.email}
                  onChange={(e) =>
                    updateKey("contact", { email: e.target.value })
                  }
                />
              </Field>
              <Field label="Phone Number">
                <Input
                  disabled={disabled}
                  value={settings.contact.phone}
                  onChange={(e) =>
                    updateKey("contact", { phone: e.target.value })
                  }
                />
              </Field>
              <Field label="Community Hub / Address">
                <Input
                  disabled={disabled}
                  value={settings.contact.address}
                  onChange={(e) =>
                    updateKey("contact", { address: e.target.value })
                  }
                />
              </Field>
              <Field label="Hours">
                <Input
                  disabled={disabled}
                  value={settings.contact.hours}
                  onChange={(e) =>
                    updateKey("contact", { hours: e.target.value })
                  }
                />
              </Field>
            </div>
            <Field label="Contact Page Intro Note">
              <Textarea
                rows={2}
                disabled={disabled}
                value={settings.contact.note}
                onChange={(e) => updateKey("contact", { note: e.target.value })}
              />
            </Field>
          </div>
        ) : null}

        {activeTab === "social" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Instagram Profile URL">
              <Input
                type="url"
                disabled={disabled}
                value={settings.social.instagram}
                onChange={(e) =>
                  updateKey("social", { instagram: e.target.value })
                }
              />
            </Field>
            <Field label="Instagram Handle">
              <Input
                disabled={disabled}
                value={settings.social.instagramHandle}
                onChange={(e) =>
                  updateKey("social", { instagramHandle: e.target.value })
                }
              />
            </Field>
            <Field label="Facebook URL (Optional)">
              <Input
                type="url"
                disabled={disabled}
                value={settings.social.facebook}
                onChange={(e) =>
                  updateKey("social", { facebook: e.target.value })
                }
              />
            </Field>
            <Field label="YouTube URL (Optional)">
              <Input
                type="url"
                disabled={disabled}
                value={settings.social.youtube}
                onChange={(e) =>
                  updateKey("social", { youtube: e.target.value })
                }
              />
            </Field>
          </div>
        ) : null}

        {activeTab === "cta" ? (
          <div className="space-y-4">
            <Field label="Closing Headline">
              <Input
                disabled={disabled}
                value={settings.cta.headline}
                onChange={(e) =>
                  updateKey("cta", { headline: e.target.value })
                }
              />
            </Field>
            <Field label="Supporting Text">
              <Textarea
                rows={2}
                disabled={disabled}
                value={settings.cta.subtext}
                onChange={(e) => updateKey("cta", { subtext: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Primary Button Label">
                <Input
                  disabled={disabled}
                  value={settings.cta.primaryLabel}
                  onChange={(e) =>
                    updateKey("cta", { primaryLabel: e.target.value })
                  }
                />
              </Field>
              <Field label="Secondary Button Label">
                <Input
                  disabled={disabled}
                  value={settings.cta.secondaryLabel}
                  onChange={(e) =>
                    updateKey("cta", { secondaryLabel: e.target.value })
                  }
                />
              </Field>
            </div>
          </div>
        ) : null}

        {activeTab === "footer" ? (
          <div className="space-y-4">
            <Field label="Footer Brand Description">
              <Textarea
                rows={3}
                disabled={disabled}
                value={settings.footer.description}
                onChange={(e) =>
                  updateKey("footer", { description: e.target.value })
                }
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Copyright Organization Name">
                <Input
                  disabled={disabled}
                  value={settings.footer.copyrightName}
                  onChange={(e) =>
                    updateKey("footer", { copyrightName: e.target.value })
                  }
                />
              </Field>
              <Field label="Newsletter Heading">
                <Input
                  disabled={disabled}
                  value={settings.footer.newsletterHeading}
                  onChange={(e) =>
                    updateKey("footer", { newsletterHeading: e.target.value })
                  }
                />
              </Field>
            </div>
            <Field label="Newsletter Subtext">
              <Input
                disabled={disabled}
                value={settings.footer.newsletterSubtext}
                onChange={(e) =>
                  updateKey("footer", { newsletterSubtext: e.target.value })
                }
              />
            </Field>
          </div>
        ) : null}

        {activeTab === "instagram" ? (
          <div className="space-y-4">
            <Field label="Instagram Section Heading">
              <Input
                disabled={disabled}
                value={settings.instagram.heading}
                onChange={(e) =>
                  updateKey("instagram", { heading: e.target.value })
                }
              />
            </Field>
            <Field label="Subtext">
              <Textarea
                rows={2}
                disabled={disabled}
                value={settings.instagram.subtext}
                onChange={(e) =>
                  updateKey("instagram", { subtext: e.target.value })
                }
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Instagram Handle">
                <Input
                  disabled={disabled}
                  value={settings.instagram.handle}
                  onChange={(e) =>
                    updateKey("instagram", { handle: e.target.value })
                  }
                />
              </Field>
              <Field label="Instagram Profile URL">
                <Input
                  disabled={disabled}
                  value={settings.instagram.profileUrl}
                  onChange={(e) =>
                    updateKey("instagram", { profileUrl: e.target.value })
                  }
                />
              </Field>
            </div>
            <p className="text-xs text-muted">
              To curate manual Instagram showcase posts, visit{" "}
              <Link
                href="/admin/instagram"
                className="text-forest underline font-medium"
              >
                Instagram Posts
              </Link>
              .
            </p>
          </div>
        ) : null}

        {activeTab === "privacy" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Page Title">
                <Input
                  disabled={disabled}
                  value={settings.privacy.title}
                  onChange={(e) =>
                    updateKey("privacy", { title: e.target.value })
                  }
                />
              </Field>
              <Field label="Last Updated">
                <Input
                  type="date"
                  disabled={disabled}
                  value={settings.privacy.lastUpdated}
                  onChange={(e) =>
                    updateKey("privacy", { lastUpdated: e.target.value })
                  }
                />
              </Field>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-charcoal">
                Policy Content
              </label>
              <RichTextEditor
                value={settings.privacy.body}
                onChange={(body) => updateKey("privacy", { body })}
                disabled={disabled}
              />
            </div>
          </div>
        ) : null}

        {activeTab === "seo" ? (
          <div className="space-y-4">
            <Field label="Default Site Title">
              <Input
                disabled={disabled}
                value={settings.seo.siteTitle}
                onChange={(e) =>
                  updateKey("seo", { siteTitle: e.target.value })
                }
              />
            </Field>
            <Field label="Default Meta Description">
              <Textarea
                rows={3}
                disabled={disabled}
                value={settings.seo.siteDescription}
                onChange={(e) =>
                  updateKey("seo", { siteDescription: e.target.value })
                }
              />
            </Field>
          </div>
        ) : null}

        {!disabled ? (
          <div className="pt-4 border-t border-sage/25 flex justify-end">
            <Button
              type="button"
              variant="primary"
              size="md"
              loading={saving}
              onClick={() => handleSave(activeTab)}
            >
              <Save className="h-4 w-4" />
              <span>Save &amp; Publish Section</span>
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
