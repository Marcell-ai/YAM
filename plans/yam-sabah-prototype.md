# YAM Sabah Humanitarian Aid & Volunteer Operations Platform — Prototype Plan

A clickable prototype for Yayasan Amal Malaysia Cawangan Sabah. It is designed for desktop first and works down to mobile. It uses mock data only, with no backend. It builds on the empty React 19 + Vite 8 + Tailwind v4 scaffold. Right now `src/App.tsx` is blank and `src/index.css` only has `@import 'tailwindcss'`.

## Decisions already made
- **Design-system source of truth:** No Figma layers are selected, so the skill's extraction step can't run. The brief's exact values are used instead: primary #0F766E, accent #F59E0B, light grey background, white cards with soft shadows, 12px radius, and Inter. No substitutes.
- **Dark mode:** It works across the whole app through a toggle in the top bar. A `/design-system` page shows every component in both modes, side by side.
- **Volunteer preview:** It always shows the fixed demo volunteer **Jovita Majanil** (Approved + Active).
- **State:** Everything lives in memory in one React context with a reducer. Reloading the page resets to the seed data, which is fine for a prototype.
- **Dependencies to add:** `react-router` for routing and `lucide-react` for icons. There's no chart or toast library: the bar chart is built from plain divs and toasts are custom.

## 1. Design system (`src/index.css` + `src/components/ui/`)

### Tokens (two levels)
- **Font:** Load Inter from Google Fonts CSS2 using `@import url(...)` placed first in `index.css`, with weights 400, 500, 600 and 700.
- **Primitives** in `@theme`:
  - teal scale 50–950, with 700 = #0F766E
  - amber 50–900, with 500 = #F59E0B
  - neutral grey 50–950
  - green, red, blue and orange status scales
  - `--radius-card: 12px`
  - soft shadow `0 1px 2px rgb(15 23 42/.06), 0 4px 12px rgb(15 23 42/.06)`
- **Semantic** CSS variables, defined on `:root` and overridden on `.dark`, then exposed through `@theme inline` so utilities like `bg-surface` and `text-fg-muted` work:
  - `--bg` (grey-50 / grey-950), `--surface` (white / grey-900), `--surface-muted`, `--border`
  - `--fg`, `--fg-muted`
  - `--primary`, `--primary-hover`, `--on-primary` (white). In dark mode the primary becomes teal-400 with grey-950 text on it.
  - `--accent` (amber-500) and `--on-accent` (grey-950, because white on amber fails contrast)
  - `--focus-ring` (amber-500, a 2px ring with an offset)
  - `--danger`
  - status tokens, each with a bg/fg pair: pending = amber, success = green, danger = red, neutral = grey, planned = blue, progress = orange
- **Contrast:** Every fg/bg pair must reach at least 4.5:1, checked with the standard contrast formula. Status badges use a tinted background (for example green-100) with 800-level text in light mode, and a 900/40 background with 300-level text in dark mode.
- **Dark mode switching:** Add `@custom-variant dark (&:where(.dark, .dark *))`. A `ThemeProvider` toggles `.dark` on `<html>` and remembers the choice in localStorage.
- **Base styles:** Put the `body` font, background and colour plus `:focus-visible` outlines inside `@layer base`.

### Components
- **Button:** variants primary, secondary, ghost, danger and accent; sizes sm and md; loading and disabled states.
- **Input / Textarea / Select:** each has a label, required asterisk, helper text and error text. Errors are linked with `aria-invalid` and `aria-describedby`.
- **Form controls:** Checkbox, Radio, Switch (`role="switch"`) and Chip (toggleable multi-select using `aria-pressed`).
- **Layout and display:** Card, Badge (`status` prop maps to the status colours), Tabs, Table wrapper (horizontal scroll on mobile) and EmptyState.
- **Overlays:** Modal (focus trap, Esc to close, overlay click, `role="dialog"`) and ConfirmDialog.
- **Toast:** `ToastProvider` + `useToast()` show messages in the bottom-right for 3.5s using `aria-live="polite"`, with success and error variants.
- **Stepper**

### `/design-system` page
- It shows two columns: light on the left, dark on the right. The right column is wrapped in a `.dark` container, which works thanks to the custom variant.
- It covers buttons in all variants and states, inputs (default, focus, error, disabled), switches, radios, checkboxes, chips, badges, a modal trigger, a type scale, and colour token swatches (primitives and semantic) with their contrast ratios.
- It can be reached from the "Preview as" area as a "Design system" link.

## 2. App shell and routing
- `main.tsx` wraps the app in ThemeProvider, ToastProvider, DataProvider and `BrowserRouter`.
- **Top bar:**
  - YAM Sabah logo mark (teal square with initials) and name
  - **Preview as: Admin / Volunteer / Public** segmented control
  - Design system link
  - theme toggle
  - user chip
  - On mobile it also has the hamburger button.
- Switching the role sets `role` in context and goes to that role's home: `/`, `/volunteer` or `/admin`.
- Role layouts use guards: if a route doesn't match the current preview role, the role switches to match automatically, so deep links still work.
- **Sidebar:** Admin and Volunteer each have their own links, with the active route highlighted. On screens below `lg` it becomes an off-canvas drawer opened by the hamburger, closed by an overlay click, Esc, or navigating.
- Public pages use a simple header with no sidebar.

### Routes
| Path | Screen |
|---|---|
| `/` | Landing |
| `/register` | Volunteer registration |
| `/login` | Login |
| `/volunteer` | Volunteer dashboard |
| `/volunteer/profile` | My Profile |
| `/admin` | Admin dashboard |
| `/admin/applications` | Volunteer Applications |
| `/admin/volunteers`, `/admin/volunteers/:id` | Volunteer List and the detail drawer/page |
| `/admin/inventory` | Aid Inventory |
| `/admin/beneficiaries` | Beneficiaries |
| `/admin/distributions` | Distributions list |
| `/admin/distributions/new`, `/admin/distributions/:id/edit` | Create/Edit Distribution |
| `/admin/distributions/:id` | Distribution detail |
| `/admin/reports` | Reports |
| `/design-system` | Design system |

## 3. Data (`src/data/seed.ts`, `src/data/store.tsx`)

### Types
- `Volunteer`: `{ id, name, email, phone, skills[], availability: { weekday, weekend, slots: ('Morning'|'Afternoon'|'Evening')[] }, applicationStatus: 'Pending'|'Approved'|'Rejected', active: boolean, appliedAt, location }`
- `AidItem`: `{ id, name, category: 'Food packs'|'Clothing'|'Medical supplies', unit, quantity, lowStockThreshold }`
- `Beneficiary`: `{ id, name, ic, address, phone, householdSize, location }`
- `Distribution`: `{ id, title, date, time, location, status: 'Planned'|'In progress'|'Completed', items: {itemId, qty}[], volunteerIds[], beneficiaryIds[] }`
- `Activity`: `{ id, text, at, type }`. These entries are added for every action.

### Seed data
Locations are Kota Kinabalu, Tuaran, Ranau, Keningau and Kudat.

- **8 volunteers:**
  - Approved + Active: Jovita Majanil (demo user), Mohd Faizal bin Hassan, Dayang Rosnah binti Awang, Ahmad Zulkifli
  - Approved + Inactive: Siti Aminah binti Yusof
  - Pending: Nurul Hidayah, Rayner Gimbang
  - Rejected: Farah Adlina
  - Phone numbers use the 01x format, emails use `@gmail.com`-style addresses, and skills are mixed.
- **10 aid items:**
  - Food packs: Rice 10kg, Cooking oil 2L, Canned sardines, Instant noodles carton
  - Clothing: Children's clothing set, Blankets, Adult clothing set
  - Medical supplies: First aid kit, Face masks box, Paracetamol strips
  - At least 3 items sit below their low-stock threshold.
- **8 beneficiaries:** realistic Sabah names and addresses (for example Kg. Tamparuli, Tuaran), IC numbers in `YYMMDD-12-XXXX` format (12 is the Sabah code), and household sizes from 2 to 9.
- **5 distributions:**
  - 2 Completed in past months, for example "Flood relief – Kudat"
  - 1 In progress
  - 2 Planned
  - Some are assigned to Jovita, so her dashboard has both upcoming and past assignments.
  - The monthly chart uses distributions plus extra historical counts in seed data covering the last 6 months.

### Reducer actions
- approve/reject volunteer, toggle active, register volunteer (status Pending), update profile
- add item
- add beneficiary
- create/update distribution
- advance status (only the next step: Planned → In progress → Completed; any other move is refused). Stock is subtracted when a distribution reaches **Completed**.

Each action adds an Activity entry. Toasts are fired by the calling UI.

## 4. Screens

### Public
1. **Landing:**
   - Hero headline "Serving Sabah communities together" over a photo. Use the `make/unsplash` skill to find Sabah or community-aid imagery (for example Mount Kinabalu villages or volunteers packing aid) with a teal gradient overlay so text stays readable.
   - Short description, plus "Volunteer with us" (accent) and "Login" (secondary) buttons.
   - A three-card "How we help" strip and a stats strip.
2. **Register:**
   - Fields: full name, email (format check), phone (Malaysian format check), password (at least 8 characters)
   - Skills chips (at least one required)
   - Availability: weekday/weekend checkboxes (at least one) plus Morning/Afternoon/Evening slot checkboxes (at least one)
   - Validation runs on submit and then live once a field has been touched.
   - On success it adds a Pending volunteer, shows a toast, and replaces the form with a confirmation card: "Application submitted, pending admin approval".
3. **Login:**
   - Email/password with validation and a "Log in as" choice of Volunteer or Admin.
   - On submit it sets the role, shows a toast, and navigates to that role's home.

### Volunteer (Jovita)
4. **Dashboard:**
   - Welcome message and an account status badge (Approved · Active).
   - Upcoming and Past tabs filter her distributions by date and status.
   - Assignment cards show activity title, date, time, location (with a map-pin icon) and a status badge, with an empty state when there are none.
5. **My Profile:**
   - Same fields as registration, minus the password.
   - Validation and a Save button; saving shows a success toast and updates the store.

### Admin
6. **Dashboard:**
   - Four summary cards: pending applications, active volunteers, planned distributions, low-stock items. Each card links to its screen.
   - Recent activity list from Activity entries.
   - Bar chart of distributions per month over 6 months, built from CSS bars with value labels and `aria-label`s.
7. **Applications:**
   - Table of Pending applicants: name, email, phone, skills, applied date.
   - Approve and Reject buttons open a ConfirmDialog. Confirming updates the row's status badge, shows a toast, and disables the buttons for that row (the row stays until you leave the page).
   - Shows an empty state when there are no pending applicants.
8. **Volunteer List:**
   - Search by name or email, a skill filter, and a status filter (All / Active / Inactive / Pending / Rejected), combined with AND.
   - The Active/Inactive Switch is enabled only for Approved volunteers and stops the click from opening the row. Toggling shows a toast.
   - Clicking a row (or pressing Enter on it) opens the detail page with contact info, skills, availability and assigned distributions.
9. **Inventory:**
   - Category tabs plus an "All" tab, and a table with item, unit, quantity and threshold.
   - Low-stock rows show an amber warning icon and a "Low stock" badge.
   - The "Add item" modal has name, category, unit, quantity (≥0) and threshold fields with validation, and shows a toast on save.
10. **Beneficiaries:**
    - Search by name, IC, location or phone.
    - The "Add beneficiary" modal has name, IC (format `######-##-####`), address, phone and household size (≥1) with validation, and shows a toast on save.
11. **Distributions:**
    - Table with title, date, location and a status badge, plus a status filter (All, Planned, In progress, Completed).
    - The "New distribution" button leads to the create screen, and clicking a row opens the detail page.
12. **Create/Edit:**
    - Fields: title, date, time, location select.
    - Item picker: add-row selector plus a quantity input for each item, showing what's in stock. If quantity is more than stock, show the inline error "Only N in stock" and block saving.
    - The volunteer picker only lists `applicationStatus==='Approved' && active` volunteers, as checkbox cards with a note explaining the rule.
    - Beneficiary selector: searchable checkbox list.
    - Validation requires at least one item, one volunteer and one beneficiary.
    - Saving shows a toast and goes to the detail page. Editing is only possible while the distribution is Planned; otherwise the edit button is hidden.
13. **Detail:**
    - Stepper with Planned, In progress and Completed.
    - The single button reads "Start distribution" or "Mark as completed" and is hidden once Completed.
    - Advancing asks for confirmation and then shows a toast.
    - Cards list items with quantities, assigned volunteers and beneficiaries.
14. **Reports:**
    - Filters: date range from/to, location, and category.
    - Summary totals: distributions, items distributed, beneficiaries reached, volunteers involved.
    - Results table with one row per distribution item line.
    - "Print / Export" button with two actions: Print calls `window.print()` with a `@media print` style that hides the sidebar and top bar; Export CSV downloads the filtered rows.

## 5. File layout
- `src/components/ui/*`
- `src/components/layout/{TopBar,Sidebar,AppLayout,PublicLayout}.tsx`
- `src/pages/public/*`, `src/pages/volunteer/*`, `src/pages/admin/*`, `src/pages/DesignSystem.tsx`
- `src/data/{types,seed,store}.ts(x)`
- `src/lib/{validation,format,theme}.ts`

Dates are formatted with the `en-MY` locale.

## 6. Edge cases
- Searches and filters that return no results show an empty state with a "Clear filters" button.
- Approving or rejecting a volunteer updates the dashboard counts right away.
- Approving a volunteer makes them selectable in the distribution picker, and deactivating removes them.
- Advancing status can't skip a step or go backwards, and the reducer enforces this too.
- The quantity check also runs on edit, comparing against current stock.
- On mobile, tables scroll horizontally, the sidebar becomes a drawer, and the top-bar role switcher shrinks to a compact select.

## 7. Verification
- Run `pnpm build`, which type-checks through Vite, and `pnpm format`.
- Click through by hand in the preview:
  - every sidebar link for both roles, plus the mobile drawer at about 375px
  - approve/reject, and the active toggle with its filter
  - the over-stock error
  - the volunteer picker excluding pending, rejected and inactive volunteers
  - advancing status through to Completed, with stock reduced
  - report filters and CSV download
  - empty-form validation on every form, and a toast after each successful action
  - the dark toggle on each screen and on the design system page
- Check contrast of the token pairs with a small script that computes contrast ratios for the semantic pairs during implementation.
