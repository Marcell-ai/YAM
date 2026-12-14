import type {
  AidItem,
  Beneficiary,
  Day,
  Distribution,
  Volunteer,
} from "@/types"

// Deterministic pseudo-random generator so the demo data is the same on every load.
let seed = 20261019
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]
const int = (min: number, max: number) =>
  Math.floor(rand() * (max - min + 1)) + min

const DAY = 86400000
const NOW = new Date()
export const daysAgo = (d: number, h = 10) => {
  const t = new Date(NOW.getTime() - d * DAY)
  t.setHours(h, int(0, 59), 0, 0)
  return t.toISOString()
}
const dateOnly = (offset: number) => {
  const d = new Date(NOW.getTime() + offset * DAY)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export const DISTRICTS = [
  "Kota Kinabalu",
  "Penampang",
  "Papar",
  "Tuaran",
  "Kudat",
  "Sandakan",
  "Tawau",
  "Keningau",
  "Ranau",
  "Semporna",
  "Lahad Datu",
  "Beaufort",
] as const
export const SKILLS = [
  "First Aid",
  "Logistics",
  "Driving",
  "Cooking",
  "Counselling",
  "Teaching",
  "Medical",
  "Boat Handling",
  "Data Entry",
  "Translation",
]
export const DAYS: Day[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
export const SLOTS = [
  "08:00–12:00",
  "08:00–17:00",
  "14:00–18:00",
  "18:00–22:00",
]
export const SEED_CATEGORIES = [
  "Food packs",
  "Clothing",
  "Medical supplies",
  "Hygiene kits",
  "School supplies",
  "Solar sets",
]

const FIRST = [
  "Ahmad",
  "Siti",
  "Nur",
  "Mohd",
  "Aisyah",
  "Rosnah",
  "Fadzil",
  "Julia",
  "Matthew",
  "Lim",
  "Tan",
  "Rahman",
  "Faridah",
  "Jainal",
  "Norhayati",
  "Gilbert",
  "Mary",
  "Azlan",
  "Hafizah",
  "Juanis",
  "Clarice",
  "Sapdin",
  "Roslan",
  "Linda",
  "Wong",
  "Zulkifli",
  "Amira",
  "Benedict",
  "Salmah",
  "Awang",
]
const LAST = [
  "Abdullah",
  "Gimbang",
  "Tingkalor",
  "Sulaiman",
  "Lajim",
  "Ambrose",
  "Mojuntin",
  "Hassan",
  "Kinsik",
  "Wei Ling",
  "Ismail",
  "Saidin",
  "Jaimin",
  "Labuk",
  "Sabtu",
  "Osman",
]
const FEMALE = new Set([
  "Siti",
  "Nur",
  "Aisyah",
  "Rosnah",
  "Julia",
  "Faridah",
  "Norhayati",
  "Mary",
  "Hafizah",
  "Clarice",
  "Linda",
  "Amira",
  "Salmah",
])
const KAMPUNG = [
  "Kg. Petagas",
  "Kg. Inobong",
  "Taman Fajar",
  "Kg. Bundu",
  "Kg. Pinggan-Pinggan",
  "Taman Indah Jaya",
  "Kg. Sri Aman",
  "Kg. Kolopis",
  "Batu 4",
  "Kg. Bukit Garam",
  "Kg. Tinangol",
  "Kg. Kawang",
]
const ic = () =>
  `${int(60, 99)}${String(int(1, 12)).padStart(2, "0")}${String(int(1, 28)).padStart(2, "0")}-12-${int(1000, 9999)}`
const phone = () =>
  `01${pick([1, 2, 3, 6, 7, 9])}-${int(200, 999)}${int(1000, 9999)}`
const availability = (): Record<Day, string | null> =>
  Object.fromEntries(
    DAYS.map((d) => [d, rand() > 0.55 ? pick(SLOTS) : null]),
  ) as Record<Day, string | null>

export const DEMO_VOLUNTEER_ID = "v-001"

export const seedVolunteers: Volunteer[] = [
  {
    id: DEMO_VOLUNTEER_ID,
    name: "Alexander Bryan",
    ic: "940512-12-5568",
    gender: "Male",
    dob: "1994-05-12",
    phone: "013-8825146",
    email: "alexander.bryan@gmail.com",
    address: "Kg. Kolopis, 89500 Penampang",
    district: "Penampang",
    skills: ["First Aid", "Logistics", "Translation", "Counselling"],
    occupation: "Community health worker",
    availability: {
      Mon: null,
      Tue: "18:00–22:00",
      Wed: null,
      Thu: "18:00–22:00",
      Fri: null,
      Sat: "08:00–17:00",
      Sun: "08:00–12:00",
    },
    status: "Approved",
    activity: "Active",
    appliedAt: daysAgo(410),
    emergency: {
      name: "Martin Majanil",
      relation: "Brother",
      phone: "019-8123304",
    },
  },
  ...Array.from({ length: 27 }, (_, i): Volunteer => {
    const first = pick(FIRST)
    const n = `${first} ${pick(LAST)}`
    const status = i < 5 ? "Pending" : i === 25 ? "Rejected" : "Approved"
    const district = pick(DISTRICTS)
    return {
      id: `v-${String(i + 2).padStart(3, "0")}`,
      name: n,
      ic: ic(),
      gender: FEMALE.has(first) ? "Female" : "Male",
      dob: `19${int(70, 99)}-${String(int(1, 12)).padStart(2, "0")}-${String(int(1, 28)).padStart(2, "0")}`,
      phone: phone(),
      email: `${n.toLowerCase().replace(/[^a-z]+/g, ".")}@mail.com`,
      address: `${pick(KAMPUNG)}, ${district}`,
      district,
      occupation: pick([
        "Teacher",
        "Healthcare worker",
        "Driver",
        "Small business owner",
        "Farmer",
        "Community volunteer",
        "Technician",
      ]),
      skills: Array.from(new Set([pick(SKILLS), pick(SKILLS), pick(SKILLS)])),
      availability: availability(),
      status,
      activity: status === "Approved" && rand() > 0.25 ? "Active" : "Inactive",
      appliedAt: daysAgo(status === "Pending" ? int(0, 9) : int(30, 900)),
      rejectReason:
        status === "Rejected" ? "Incomplete contact details." : undefined,
      emergency: {
        name: `${pick(FIRST)} ${pick(LAST)}`,
        relation: pick(["Spouse", "Parent", "Sibling"]),
        phone: phone(),
      },
    }
  }),
]

export const seedItems: AidItem[] = [
  {
    id: "i-1",
    name: "Dry food pack (rice, oil, sugar)",
    category: "Food packs",
    unit: "packs",
    quantity: 340,
  },
  {
    id: "i-2",
    name: "Canned food pack",
    category: "Food packs",
    unit: "packs",
    quantity: 180,
  },
  {
    id: "i-3",
    name: "Baby formula",
    category: "Food packs",
    unit: "tins",
    quantity: 45,
  },
  {
    id: "i-4",
    name: "Adult clothing set",
    category: "Clothing",
    unit: "sets",
    quantity: 120,
  },
  {
    id: "i-5",
    name: "Children clothing set",
    category: "Clothing",
    unit: "sets",
    quantity: 95,
  },
  {
    id: "i-6",
    name: "Blanket",
    category: "Clothing",
    unit: "pcs",
    quantity: 160,
  },
  {
    id: "i-7",
    name: "First aid kit",
    category: "Medical supplies",
    unit: "kits",
    quantity: 60,
  },
  {
    id: "i-8",
    name: "Face masks (box of 50)",
    category: "Medical supplies",
    unit: "boxes",
    quantity: 75,
  },
  {
    id: "i-9",
    name: "Hygiene kit",
    category: "Hygiene kits",
    unit: "kits",
    quantity: 130,
  },
  {
    id: "i-10",
    name: "School stationery set",
    category: "School supplies",
    unit: "sets",
    quantity: 200,
  },
  {
    id: "i-11",
    name: "Individual solar set",
    category: "Solar sets",
    unit: "sets",
    quantity: 24,
  },
]

export const seedBeneficiaries: Beneficiary[] = Array.from(
  { length: 36 },
  (_, i) => {
    const district = pick(DISTRICTS)
    return {
      id: `b-${i + 1}`,
      name: `${pick(FIRST)} ${pick(LAST)}`,
      ic: ic(),
      phone: phone(),
      address: `${pick(KAMPUNG)}, ${district}`,
      district,
      household: int(1, 9),
      monthlyIncome: int(500, 4500),
      eligibilityStatus: "Eligible" as const,
      eligibilityReviewedAt: daysAgo(int(1, 30)),
      eligibilityReviewedBy: "Administrator",
      eligibilityNote: "Pre-reviewed sample record.",
      notes: pick([
        "",
        "",
        "Single mother, 4 children",
        "Elderly living alone",
        "Affected by recent flood",
        "OKU in household",
        "Fisherman, irregular income",
      ]),
      registeredAt: daysAgo(int(1, 300)),
    }
  },
).sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))

const approved = seedVolunteers
  .filter((v) => v.status === "Approved" && v.activity === "Active")
  .map((v) => v.id)
const pickSome = <T>(arr: T[], n: number) =>
  [...arr].sort(() => rand() - 0.5).slice(0, n)
const bIds = (district: string, n: number) => {
  const local = seedBeneficiaries
    .filter((b) => b.district === district)
    .map((b) => b.id)
  return pickSome(
    local.length >= n ? local : seedBeneficiaries.map((b) => b.id),
    n,
  )
}

export const seedDistributions: Distribution[] = [
  {
    id: "d-1",
    code: "DST-001",
    title: "Penampang flood food aid",
    date: dateOnly(0),
    startTime: "08:00",
    endTime: "15:00",
    location: "Dewan Serbaguna Kg. Kolopis",
    district: "Penampang",
    status: "In progress",
    items: [
      { itemId: "i-1", qty: 60 },
      { itemId: "i-6", qty: 40 },
      { itemId: "i-9", qty: 40 },
    ],
    volunteers: [
      DEMO_VOLUNTEER_ID,
      ...pickSome(
        approved.filter((x) => x !== DEMO_VOLUNTEER_ID),
        6,
      ),
    ],
    beneficiaries: bIds("Penampang", 8),
    notes: "Families displaced by flash floods along Sungai Moyog.",
    stockDeducted: false,
  },
  {
    id: "d-2",
    code: "DST-002",
    title: "Kudat monthly food packs",
    date: dateOnly(3),
    startTime: "09:00",
    endTime: "13:00",
    location: "Kg. Tinangol community hall",
    district: "Kudat",
    status: "Planned",
    items: [
      { itemId: "i-1", qty: 50 },
      { itemId: "i-2", qty: 30 },
    ],
    volunteers: pickSome(approved, 4),
    beneficiaries: bIds("Kudat", 6),
    notes: "",
    stockDeducted: false,
  },
  {
    id: "d-3",
    code: "DST-003",
    title: "Tawau medical supplies",
    date: dateOnly(7),
    startTime: "08:30",
    endTime: "16:00",
    location: "SK Kinabutan",
    district: "Tawau",
    status: "Planned",
    items: [
      { itemId: "i-7", qty: 20 },
      { itemId: "i-8", qty: 25 },
    ],
    volunteers: pickSome(approved, 3),
    beneficiaries: bIds("Tawau", 5),
    notes: "Coordinate with Klinik Kesihatan Kinabutan.",
    stockDeducted: false,
  },
  {
    id: "d-4",
    code: "DST-004",
    title: "Keningau school supplies",
    date: dateOnly(12),
    startTime: "09:00",
    endTime: "12:00",
    location: "SK Bingkor",
    district: "Keningau",
    status: "Planned",
    items: [
      { itemId: "i-10", qty: 80 },
      { itemId: "i-5", qty: 40 },
    ],
    volunteers: [DEMO_VOLUNTEER_ID],
    beneficiaries: bIds("Keningau", 6),
    notes: "",
    stockDeducted: false,
  },
  {
    id: "d-5",
    code: "DST-000",
    title: "Ranau landslide relief",
    date: dateOnly(-24),
    startTime: "07:30",
    endTime: "17:00",
    location: "Kg. Mesilou",
    district: "Ranau",
    status: "Completed",
    items: [
      { itemId: "i-1", qty: 40 },
      { itemId: "i-4", qty: 30 },
      { itemId: "i-6", qty: 50 },
      { itemId: "i-7", qty: 10 },
    ],
    volunteers: [
      DEMO_VOLUNTEER_ID,
      ...pickSome(
        approved.filter((x) => x !== DEMO_VOLUNTEER_ID),
        8,
      ),
    ],
    beneficiaries: bIds("Ranau", 10),
    notes: "",
    stockDeducted: true,
  },
  {
    id: "d-6",
    code: "DST-00A",
    title: "Sandakan Ramadan food packs",
    date: dateOnly(-45),
    startTime: "15:00",
    endTime: "19:00",
    location: "Masjid Jamek Sandakan",
    district: "Sandakan",
    status: "Completed",
    items: [
      { itemId: "i-1", qty: 120 },
      { itemId: "i-2", qty: 60 },
      { itemId: "i-3", qty: 15 },
    ],
    volunteers: pickSome(approved, 10),
    beneficiaries: bIds("Sandakan", 12),
    notes: "",
    stockDeducted: true,
  },
  {
    id: "d-7",
    code: "DST-00B",
    title: "Semporna hygiene kits",
    date: dateOnly(-12),
    startTime: "08:00",
    endTime: "14:00",
    location: "Pulau Bum Bum jetty",
    district: "Semporna",
    status: "Completed",
    items: [
      { itemId: "i-9", qty: 70 },
      { itemId: "i-8", qty: 10 },
    ],
    volunteers: pickSome(approved, 6),
    beneficiaries: bIds("Semporna", 9),
    notes: "",
    stockDeducted: true,
  },
  {
    id: "d-8",
    code: "DST-008",
    title: "Ranau individual solar installations",
    date: dateOnly(0),
    startTime: "09:00",
    endTime: "15:00",
    location: "Kg. Mesilou",
    district: "Ranau",
    status: "In progress",
    items: [{ itemId: "i-11", qty: 2 }],
    volunteers: pickSome(approved, 3),
    beneficiaries: bIds("Ranau", 2),
    notes:
      "Record household income, house photo, installation date and receipt confirmation for each recipient.",
    stockDeducted: false,
  },
]
// Give the codes a clean running order by date.
;[...seedDistributions]
  .sort((a, b) => a.date.localeCompare(b.date))
  .forEach((d, i) => (d.code = `DST-${String(i + 1).padStart(3, "0")}`))

seedDistributions
  .filter((d) => d.status === "Completed")
  .forEach((d) => {
    d.recipientRecords = Object.fromEntries(
      d.beneficiaries.map((id) => [
        id,
        { deliveredOn: d.date, receiptConfirmed: true },
      ]),
    )
  })
