-- 0005_seed_core.sql
-- Structural core categories and default website settings (safe for production, idempotent)

insert into public.event_categories (name, slug, tagline, description, image_path, color, show_on_homepage, sort_order)
values
  (
    'Little Explorers',
    'little-explorers',
    'Children & Young Learners',
    'Playful, hands-on workshops, nature walks, storytelling, and creative mornings designed to spark curiosity and gentle confidence.',
    '/images/placeholders/little-explorers.svg',
    '#D9876A',
    true,
    1
  ),
  (
    'Growing Together',
    'growing-together',
    'Expecting Mothers & Families',
    'Nurturing circles, mindful movement, creative bonding, and supportive community gatherings for parents-to-be and young families.',
    '/images/placeholders/growing-together.svg',
    '#A6B89B',
    true,
    2
  ),
  (
    'Golden Moments',
    'golden-moments',
    'Senior Citizens',
    'Warm, unhurried social afternoons, memory sharing, music, gentle crafts, and companionship that celebrate wisdom and joy.',
    '/images/placeholders/golden-moments.svg',
    '#E8C07D',
    true,
    3
  ),
  (
    'Together as One',
    'together-as-one',
    'Intergenerational & Community',
    'Shared tables, festive celebrations, and collaborative activities where grandparents, parents, and children learn and laugh side by side.',
    '/images/placeholders/together-as-one.svg',
    '#294B3B',
    true,
    4
  )
on conflict (slug) do update
set
  name = excluded.name,
  tagline = excluded.tagline,
  description = excluded.description,
  color = excluded.color,
  show_on_homepage = excluded.show_on_homepage,
  sort_order = excluded.sort_order,
  image_path = coalesce(public.event_categories.image_path, excluded.image_path);

insert into public.site_settings (key, value)
values
  (
    'hero',
    '{
      "eyebrow": "Roots to Wings Club",
      "headline": "Growing Together, One Beautiful Moment at a Time.",
      "subtext": "Creating joyful experiences, meaningful connections, and lasting memories for every generation.",
      "primaryCtaLabel": "Explore Our Events",
      "secondaryCtaLabel": "Discover Our Story",
      "image": "/images/placeholders/hero-community.svg",
      "imageAlt": "Warm botanical illustration representing Roots to Wings Club community"
    }'::jsonb
  ),
  (
    'purpose',
    '{
      "eyebrow": "Our Purpose",
      "headline": "Every Age Has a Story. Every Story Deserves to Bloom.",
      "body": "Roots to Wings Club creates thoughtful opportunities for children, expecting mothers, families, and senior citizens to connect, discover, learn, celebrate, and experience life together.",
      "image": "/images/placeholders/purpose-sapling.jpg",
      "imageAlt": "Hands cradling a young green sapling in soil",
      "pillars": [
        {
          "title": "Growing together",
          "description": "Experiences tailored for every stage of life, rooted in curiosity, care, and shared learning."
        },
        {
          "title": "Creating memories",
          "description": "Unhurried, screen-free moments crafted to linger warmly long after the day ends."
        },
        {
          "title": "Building connections",
          "description": "Bridging generations so children, parents, and elders find genuine belonging in one circle."
        }
      ]
    }'::jsonb
  ),
  (
    'about',
    '{
      "headline": "A Community Built Around Care, Wonder, and Belonging",
      "lead": "Roots to Wings Club brings neighbors and families together through curated, small-group gatherings that honor every chapter of life.",
      "story": "<p>Modern life often separates generations into separate schedules and spaces. Roots to Wings Club was created to bring them back into the same warm circle.</p><p>Whether it is a child discovering clay and storytelling, an expecting mother finding calm companionship, or a senior citizen sharing stories over tea, every gathering is designed with intention, accessibility, and genuine warmth.</p>",
      "image": "/images/placeholders/about-gathering.svg",
      "imageAlt": "Roots to Wings Club editorial community illustration"
    }'::jsonb
  ),
  (
    'mission',
    '{
      "missionTitle": "Our Mission",
      "missionBody": "To nurture inclusive, joyful, and deeply human community experiences where people of all ages feel seen, welcomed, and connected.",
      "visionTitle": "Our Vision",
      "visionBody": "A neighborhood culture where childhood wonder, family care, and elder wisdom grow side by side — turning ordinary days into cherished memories.",
      "values": [
        {
          "title": "Warmth & Inclusion",
          "description": "Every gathering is paced and arranged so toddlers, expectant parents, and seniors feel equally comfortable."
        },
        {
          "title": "Thoughtful Craft",
          "description": "Small-group formats, tactile activities, and welcoming hosts make room for real conversation."
        },
        {
          "title": "Intergenerational Bonds",
          "description": "We believe communities flourish when every age learns from and celebrates one another."
        }
      ]
    }'::jsonb
  ),
  (
    'contact',
    '{
      "email": "",
      "phone": "",
      "address": "",
      "hours": "",
      "note": "Have a question about an upcoming gathering or want to collaborate with us? Send us a note anytime."
    }'::jsonb
  ),
  (
    'social',
    '{
      "instagram": "https://www.instagram.com/roots_to_wings_club/",
      "instagramHandle": "@roots_to_wings_club",
      "facebook": "",
      "youtube": "",
      "whatsapp": ""
    }'::jsonb
  ),
  (
    'cta',
    '{
      "headline": "There''s a Place for Everyone in Our Circle.",
      "subtext": "Come be part of experiences that bring people closer and make everyday moments extraordinary.",
      "primaryLabel": "Explore Events",
      "secondaryLabel": "Get in Touch"
    }'::jsonb
  ),
  (
    'footer',
    '{
      "description": "A community club creating joyful, inclusive, and memorable gatherings for children, expecting mothers, families, and senior citizens.",
      "copyrightName": "Roots to Wings Club",
      "newsletterHeading": "Stay in the Circle",
      "newsletterSubtext": "Gentle updates when new seasonal gatherings open for registration."
    }'::jsonb
  ),
  (
    'privacy',
    '{
      "title": "Privacy Policy",
      "lastUpdated": "2026-12-07",
      "body": "<h2>How We Care for Your Information</h2><p>Roots to Wings Club respects your privacy and keeps attendee and contact information strictly confidential. We never sell or publicly display personal contact details.</p><h3>Event Registrations</h3><p>Details submitted when registering for an event—such as your name, email address, phone number, and participant notes—are used solely by authorized club organizers to coordinate attendance, safety, and event updates.</p><h3>Newsletter & Contact</h3><p>If you subscribe to club updates or send a message through our contact page, we use your email only to respond or share upcoming Roots to Wings Club gatherings. You may request removal of your details at any time by contacting us.</p>"
    }'::jsonb
  ),
  (
    'seo',
    '{
      "siteTitle": "Roots to Wings Club",
      "siteDescription": "Creating joyful experiences, meaningful connections, and lasting memories for children, families, expecting mothers, and senior citizens."
    }'::jsonb
  ),
  (
    'instagram',
    '{
      "heading": "From Our Community Journal",
      "subtext": "Follow along for glimpses of gatherings, seasonal announcements, and everyday warmth.",
      "handle": "@roots_to_wings_club",
      "profileUrl": "https://www.instagram.com/roots_to_wings_club/"
    }'::jsonb
  )
on conflict (key) do nothing;
