# Content & Organizer Guide

Welcome to the **Roots to Wings Content Studio** (`/admin`). Everything on the public website can be managed from your browser without touching code or redeploying.

## 1. Signing In

1. Visit `/admin` (redirects to `/admin/login`).
2. Enter your authorized administrator email and password.

## 2. Creating & Publishing Events (`/admin/events`)

1. Click **Create Event**.
2. Fill in the **Basics**:
   - **Title** & **Slug** (auto-generated from the title; forms the shareable link `/events/your-slug`).
   - **Audience Category** (or click `+` to create a new category on the spot).
   - **Short Description** (for event cards) and **Full Description** (rich text with headings, lists, quotes, and links).
3. Set **Date, Time & Venue** (plus an optional Google Maps link).
4. Add **Activities**, **Highlights**, **Who Can Attend**, and **Organizer Contact** details.
5. Configure **Registration Settings**:
   - To register through WhatsApp, paste that event's **WhatsApp group invite link** (`https://chat.whatsapp.com/...`). The event page will show **Join WhatsApp to register** instead of the website form. Organizers share payment instructions and confirm bookings in the group. Joining or opening the link does not create a website registration or mark a payment as received.
   - Leave the WhatsApp field blank to keep website registration. Enable/disable registration and registration dates still control whether visitors can join. Duplicating an event clears its WhatsApp link, so configure the new event's own group before publishing.
   - Toggle online registration on/off.
   - Set **Max Attendees** (leave blank for unlimited) and **Allow waitlist when full**.
   - Turn on **Child event (guardian registration mode)** when parents/guardians register on behalf of children — the public form will automatically ask for each participating child's name and age.
   - Add **Custom Registration Questions** (short text, long text, dropdown select, checkbox, or number).
6. Upload a **Cover Photograph** and write short alt text.
7. Choose how to save in the **Publishing** panel:
   - **Save Changes** with status `Draft` to keep working privately (use **Preview** at the top to see how it looks!).
   - **Publish Now** to make it live immediately on the homepage and `/events`.
   - Or set a future **Schedule Publication** date/time with status `Published` to release automatically at that time.

## 3. Completing an Event & Sharing Memories

Once an event has taken place:
1. Open the event in `/admin/events` and switch to the **Photos** tab (or visit `/admin/gallery` and select the event in **Link to Event**).
2. Drag and drop photographs from your computer. Images are automatically optimized for fast loading.
3. Drag cards to reorder them and type optional captions.
4. Click **Complete** in the event's Publishing panel.
   - The event moves from *Upcoming* to *Past Events*.
   - Its public detail page automatically switches from the registration box to a **Memories From This Gathering** photo gallery with lightbox viewing.
   - Published photos also appear on the homepage **Memories** wall and `/gallery`.

## 4. Managing Registrations (`/admin/registrations`)

- Filter by **Event** or **Status** (`Confirmed`, `Attended`, `Waitlisted`, `Cancelled`), or search by name, email, phone, or 8-character reference code.
- Click any attendee row to inspect child participant names/ages, custom question answers, and save private **Admin Notes**.
- Updating an attendee's status (for example, cancelling a confirmed booking or promoting someone from the waitlist to `Confirmed`) automatically recalculates the event's taken seat count.
- Click **Export CSV** to download a spreadsheet of the current filtered roster (including all custom question answers).

## 5. Updating Website Copy & Sections

- **Website Content (`/admin/content`)**: Edit the Homepage Hero headline/photo, Our Purpose, About Us story, Mission & Vision, Contact details, Social Media links, Closing CTA, Footer & Newsletter copy, Instagram heading, Privacy Policy, and SEO defaults.
- **Categories (`/admin/categories`)**: Edit the 4 core audience cards or add new audience groups; toggle **Show on Homepage** to control which cards feature on the home screen.
- **Impact Stats (`/admin/impact`)**: Add real, verified community numbers. Leave unpublished if you prefer the introductory message instead.
- **Testimonials (`/admin/testimonials`)**: Publish genuine quotes from community members with optional portraits.
- **Messages & Newsletter (`/admin/messages`, `/admin/newsletter`)**: Read contact inquiries and export newsletter subscribers.
