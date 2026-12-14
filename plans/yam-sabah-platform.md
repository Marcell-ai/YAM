# YAM Sabah Humanitarian Aid & Volunteer Operations Platform — Build Plan

Clickable UI prototype for Yayasan Amal Malaysia Cawangan Sabah. Front end only, mock data, no backend. Designed for desktop first and works on mobile.

## 1. Decisions so far
- **Stack:** the existing React 19, Vite 8 and Tailwind v4 scaffold. No backend; all data is mock data held in React state. Changes last only for the current session.
- **Interview findings:** Volunteer records capture full name, IC number, occupation / work background and availability; applicants may self-report initial skills, while verified skill tags are assessed and maintained by Admin. Beneficiary records capture recipient and household details, household income, an Admin eligibility decision and, for individual solar-set recipients, a house photo. Each distribution records actual delivery date and recipient-confirmed receipt; solar distributions also record installation date. The post-mission report automatically summarizes aid quantities, delivery/installation dates and receipt confirmations.
- **Prototype data handling:** House photos are accepted as images up to 5 MB and held in client memory only. Production use requires secure backend storage, access controls and an agreed retention policy; do not treat this prototype as persistent case storage.
- **Stakeholder scope:** Admin and Volunteer are the system users. Management reviews operational summaries and distribution reports in the existing Admin area; it does not get a separate role. Public pages are limited to volunteer registration and sign-in. Beneficiaries have no login and are recorded by Admin. The project development team is involved in delivery and QA, not as a runtime user.
- **Prototype authentication:** Admin signs in with `admin@yam.org.my` / `demo1234`; seeded volunteer accounts use `demo1234`, and newly registered volunteers use their registration password after approval. New volunteer password verifiers and operational records are held in memory; successful sign-in stores the role for the browser session. This is a demo flow, not production authentication or authorization.
- **Volunteer identity:** the signed-in volunteer sees and edits their own profile and assigned activities.
- **Visual direction:** the full therishithakor.com style on public pages, and a calmer version inside the app.
- **Colour:** the reference design's palette only. Teal and amber are **removed entirely**.
  - Main surfaces are warm greige and charcoal. The primary action colour is charcoal: pill buttons in light mode, cream pills in dark mode.
  - The supporting accents are the reference's door colours (navy, plum, sage, rust) and brass.
- **Type:** Bricolage Grotesque for headlines, Inter for body text and UI. Both come from Google Fonts via a CSS2 `@import` at the top of `src/index.css`.
- **Shape:** 12px corners on cards, fully rounded pill buttons as in the reference, warm off-white cards with soft shadows, and full light and dark modes. Dark mode uses the reference's charcoal footer look.

## 2. Dependencies to add
- `react-router` (v7) for routing, using `createBrowserRouter`.
- `motion` for page transitions, the flip calendar, doors, the pull cord and list stagger animations.
- `lucide-react` for icons. No emojis anywhere.
- No chart library: charts are lightweight hand-written SVG components (bar, donut, sparkline), which keeps the bundle small and lets them follow the theme.

## 3. Design tokens (`src/index.css`)
Tokens are CSS variables under `:root` and `.dark`, exposed through Tailwind v4 `@theme inline`:

Palette taken from the reference (therishithakor.com):

| Token | Light | Dark |
|---|---|---|
| `--bg` (greige wall) | `#ECE8E3` | `#1C1A1A` |
| `--surface` (card) | `#F7F5F1` | `#252322` |
| `--surface-2` (inset / hover) | `#E4DFD9` | `#2E2B29` |
| `--ink` (headline text) | `#1C1A1A` | `#EEEAE4` |
| `--ink-muted` (grey second line, e.g. "I am a") | `#7A7672` | `#8A8580` |
| `--ink-soft` (body copy) | `#4A4643` | `#BDB7B0` |
| `--line` | `#D9D3CC` | `#3A3634` |
| `--primary` (pill buttons, active nav) | `#1C1A1A` (on `#F7F5F1`) | `#EEEAE4` (on `#1C1A1A`) |
| `--brass` (plaques, handles, highlights, focus ring) | `#C9A55C` | `#D4B36E` |
| `--door-navy` | `#34425A` | `#4A5A78` |
| `--door-plum` | `#54444A` | `#6E5A62` |
| `--door-sage` | `#7E8C78` | `#95A48E` |
| `--door-rust` | `#B0562E` | `#C96A3F` |
| `--live` (green dot, as in "Available for work") | `#7CB342` | `#8BC34A` |

- **Semantic mapping** (no new colours are introduced). Each status has a tinted badge background at about 14% opacity:
  - success = sage, warning = brass, danger = rust, info = navy, neutral/archived = plum.
  - "Live / Active" indicators use the small `--live` green dot.
- **Chart series** use the door colours in this order: navy, rust, sage, plum, brass.
- **Role and section accents:** Beneficiaries = rust, Distributions = navy, Volunteers = sage, Aid Stock = plum, Reports = brass. These appear as small icon chips and chart colours, never as large fills.
- **Background texture:** the greige page gets a very subtle vertical gradient (`#ECE8E3` → `#E6E1DB`), giving the soft wall lighting seen in the reference.

- Radius: `--radius: 12px`. Shadows: `--shadow-soft: 0 1px 2px rgb(0 0 0/.04), 0 8px 24px -12px rgb(28 27 25/.18)`.
- Font families: `--font-display` (Bricolage Grotesque, weights 600–800) and `--font-sans` (Inter, weights 400–700).
- Dark mode: a `.dark` class on `<html>`, set up with `@custom-variant dark (&:where(.dark, .dark *))`. The theme is saved to localStorage and defaults to the system setting.
- Global element styles go inside `@layer base`.
- Motion respects `prefers-reduced-motion`: the flip, door and cord animations fall back to simple fades.

## 4. Signature components from the reference style
- **FlipHeadline:** a split-flap, flip-calendar style headline. Words such as "Relief / Hope / Care / Sabah" cycle every 2.8s, with each letter tile flipping on the X axis. Used on the landing hero.
- **FlipHeadline styling:** it matches the reference spiral calendar.
  - An off-white card with metal ring binders across the top and a stacked-page edge.
  - A heavy charcoal drop block behind it, and a small `03 / 05` counter.
  - A two-line lead-in sits above it, with the first line in ink and the second in muted grey (e.g. "Bantuan untuk Sabah." / "We bring").
- **ArchDoor:** a reference-style panelled arched door.
  - A white arch frame, vertical groove texture, a brass name plaque and a brass lever handle.
  - On hover or focus the door swings open on the Y axis to show content.
  - Used for the public entry points: *Register as a Volunteer* (sage), *Volunteer Sign In* (navy), and *Administrator Sign In* (plum).
  - The section headline follows the reference pattern and directs visitors to volunteer registration and sign-in.
- **PullCordToggle:** a braided rope with a wooden teardrop knob hanging in the top-right of public pages. Dragging or clicking it springs the cord down and switches light/dark. It also works with Enter or Space. Inside the app, a calmer sun/moon icon button is used instead.
- **Header pill:** the reference's rounded "Local time 10:40am · date" info pill, reused as "Kota Kinabalu 10:40am · date" using the live time in Malaysia (UTC+8).
- **Footer band:** a reference-style band of small caps labels, e.g. "VOLUNTEER REGISTRATION · AID DISTRIBUTION · ACROSS SABAH".
- **Closing call to action:** a full-width charcoal block inviting visitors to register as YAM Sabah volunteers, followed by the footer columns.
- **Container style:** a large rounded "sheet" (24px radius on public pages) floating on the greige background with generous padding. Inside the app, plain cards with 12px corners.
- **Calmer app version:** no flip or door effects. It keeps:
  - Bricolage headings, the greige background and soft off-white cards.
  - Charcoal pill buttons with the circular arrow detail.
  - Thin brass rules for active states.
  - A 150–250ms fade/slide on route change, and staggered list entry.

## 5. App shell and navigation
- **Public entry:** top bar with logo and links to Home, Register as Volunteer and Sign In. No public-role preview or unrelated public service links.
- **App layout (Admin/Volunteer):** a 260px sidebar on the left (collapses to a drawer below `lg`), and a top bar with page title, theme button and the signed-in user's avatar.
- **Route access:** Admin and Volunteer routes redirect to the matching sign-in tab unless the corresponding role has signed in. This client-side prototype guard is not production authorization.
- **Mobile:** tables turn into stacked cards below `md`, and the sidebar becomes an off-canvas drawer.

## 6. Routes and screens
### Public entry
- `/`: a concise YAM Sabah landing page that directs visitors to volunteer registration or sign-in.
- `/volunteer-signup`: collect volunteer personal/contact details, IC number, occupation / work field, optional self-reported initial skills and availability. YAM verifies skills during review. Submission creates a Pending application for Admin.
- `/login`: sign-in entry for Admin and approved Volunteers.
- No public aid-request, donation/payment or programme-browsing workflows.

### Admin (`/admin/...`)
1. **Dashboard:** operational overview of volunteer applications, active volunteers, beneficiaries, upcoming distributions and stock. Management uses this dashboard and the distribution report for oversight; no separate Management role is added.
2. **Volunteer Registration:** view applications, approve/reject volunteers and assess/update their skill tags.
3. **Distributions:** create and manage aid distributions, record dates and locations, select beneficiaries and items, and assign volunteers. Show planned, in-progress and completed distributions.
4. **Beneficiaries:** maintain beneficiary records and review eligibility internally; only records marked Eligible can be assigned to new distributions. Beneficiaries do not sign in or manage their own records.
5. **Aid Stock:** manage aid categories/items and quantities needed for distribution.
6. **Post-Mission Report:** automatically summarize aid quantities distributed, actual delivery dates, solar installation dates where applicable, and recipient receipt confirmations for Management review. No donations, financial reporting, volunteer-hours reporting or unrelated exports.

### Volunteer (`/volunteer/...`)
- **Profile:** view and update personal/contact details and weekly availability. Skills are assessed and maintained by Admin.
- **Assignments:** view distributions assigned by Admin. Volunteers do not self-assign, withdraw from missions, check in/out, or manage hours and certificates.

### Functional requirements traceability
| FR | Implemented workflow |
|---|---|
| FR-01 | Volunteers submit name, IC, contact details, occupation, weekly availability and optional self-reported initial skills. |
| FR-02 | Admin and Volunteers sign in with valid prototype credentials; new volunteer accounts use their registration password after approval. |
| FR-03 | Admin reviews pending applications and approves or rejects them. |
| FR-04 | Approved Volunteers update their contact details and current availability in their own profile. |
| FR-05 | Admin assigns verified skill tags based on work background and review, separately from applicants' self-reported skills. |
| FR-06 | Admin searches and filters volunteers by skill and weekly availability; the assignment picker also filters for date/time overlap. |
| FR-07 | Admin records and updates aid-item stock quantities. |
| FR-08 | Admin records recipient and household details, income, house photo and eligibility status/review note; new records start Pending review and solar activity completion requires income and a photo. |
| FR-09 | Admin schedules activities and assigns only Eligible beneficiaries. Allocations reduce available stock immediately; on-hand quantity is deducted once when the activity is completed. |
| FR-10 | Admin assigns only approved, active Volunteers; each Volunteer views their own assigned activities. |
| FR-11 | Admin records each recipient's delivery date and receipt confirmation, plus installation date for solar aid; completion is blocked until required records are present. |
| FR-12 | Completed activities feed the Admin/Management post-mission report with dates, actual delivery venue, aid quantities, beneficiaries and receipt status. Admin can filter and group the report by venue, date and aid category. |

### Project development team
- Requirements analysis, design and testing happen during project delivery. The development team does not receive an operational account or additional in-app functions.

## 7. Code structure
```
src/
  main.tsx                 application entry
  index.css                fonts, tokens, theme and base styles
  app/router.tsx           public, Admin and Volunteer routes
  app/providers.tsx        theme, session-role and toast providers
  data/seed.ts             mock volunteers, beneficiaries, aid items and distributions
  store/store.tsx          context state and typed actions for stakeholder workflows
  types.ts                 volunteer, beneficiary, aid item and distribution types
  components/ui/           Button, Input, Select, Checkbox, Switch, Badge, Card, Table, Tabs, Modal, Drawer, Toast, EmptyState, Skeleton, Avatar, Stat, charts/{Bar,Donut,Sparkline}
  components/signature/    FlipHeadline, ArchDoor, PullCordToggle, CountUp
  layouts/                 PublicLayout, AppLayout and shared navigation
  pages/public/{Landing,Login,VolunteerSignup}.tsx
  pages/admin/{Dashboard,Volunteers,Distributions,DistributionDetail,Beneficiaries,AidItems,Reports}.tsx
  pages/volunteer/{Profile,Assignments}.tsx
```
- **Store:** context state is seeded from `data/`. There is no persistence, so a reload resets operational data while retaining the theme.
- **Mock data volume:** about 30 volunteers, 8 distribution activities, including an individual solar installation flow. Beneficiary records include household size and sample household income. Names and places are realistic for Sabah: districts include Kota Kinabalu, Penampang, Papar, Tuaran, Kudat, Sandakan, Tawau, Keningau, Ranau, Semporna, Lahad Datu and Beaufort.
- **Text language:** English, with a few Malay touches in labels such as "Bantuan" and "Sukarelawan" in subtitles.

## 8. Edge cases and states
- Lists have an empty state and a short 400ms skeleton on first load.
- Registration/profile forms validate required fields, Malaysian phone format (`01x-xxxxxxx`) and IC format (`xxxxxx-xx-xxxx`). Errors show inline, and the first field with an error gets focus.
- A distribution cannot be completed until each selected beneficiary has a delivery date and receipt confirmation. Solar-set recipients additionally require household income, a house photo and an installation date. These remain part of the beneficiary/distribution record, not a separate feature area.
- Rejections and other irreversible Admin actions ask for confirmation. Success shows a toast.
- **Accessibility:** focus rings are a 2px charcoal outline (cream in dark mode) with a brass offset ring. Every drawer and modal traps focus and closes with Esc, and icon-only buttons have labels. Colour contrast meets AA in both themes:
  - Badge text uses darker shades of the door colours on tinted backgrounds.
  - Muted grey is never used for body text smaller than 14px.

## 9. Build order
1. Set up tokens, fonts, theme, providers, router and the Admin/Volunteer layouts.
2. Implement mock data, store and types for volunteers, beneficiaries, aid items and distributions.
3. Implement volunteer registration/profile/availability and Admin volunteer review.
4. Implement Admin beneficiary records, aid stock and distribution assignment.
5. Implement volunteer assignment viewing and the Admin dashboard/distribution report.
6. Verify responsive layout, dark mode and reduced-motion behavior.

## 10. Verification
- `pnpm build` and `pnpm exec tsc --noEmit` pass.
- Check in the running preview:
  - Admin can review volunteer applications, assess skills, maintain beneficiaries and stock, create distributions and assign volunteers.
  - A Volunteer can register, update personal details/availability and view Admin-assigned distributions.
  - Completing a distribution records recipient delivery dates and confirmations; solar distributions also record installation dates.
  - The generated post-mission report includes aid quantities, delivery/installation dates and receipt status for Admin/Management review.
  - Public visitors have only the volunteer registration and sign-in entry points; beneficiaries have no login.
  - Layouts work at 375px, 768px and 1440px.
