export type Role = "admin" | "volunteer" | "public"
export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "live"

/* Module 1: Volunteer Registration */
export type VolunteerStatus = "Pending" | "Approved" | "Rejected"
export type Day = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"

export interface Volunteer {
  id: string
  name: string
  ic: string
  gender: "Male" | "Female"
  dob: string
  phone: string
  email: string
  address: string
  district: string
  occupation: string
  selfReportedSkills?: string[]
  skills: string[]
  availability: Record<Day, string | null>
  status: VolunteerStatus
  activity: "Active" | "Inactive"
  appliedAt: string
  rejectReason?: string
  emergency: { name: string; relation: string; phone: string }
}

/* Module 2: Aid Distribution */
export interface AidItem {
  id: string
  name: string
  category: string
  unit: string
  quantity: number
}

export type EligibilityStatus =
  | "Pending"
  | "Eligible"
  | "Ineligible"

export interface Beneficiary {
  id: string
  name: string
  ic: string
  phone: string
  address: string
  district: string
  household: number
  monthlyIncome?: number
  housePhoto?: { name: string; dataUrl: string }
  eligibilityStatus: EligibilityStatus
  eligibilityReviewedAt?: string
  eligibilityReviewedBy?: string
  eligibilityNote?: string
  notes: string
  registeredAt: string
}

export type DistributionStatus = "Planned" | "In progress" | "Completed"

export interface RecipientDistributionRecord {
  deliveredOn: string
  installedOn?: string
  receiptConfirmed: boolean
}

export interface Distribution {
  id: string
  code: string
  title: string
  date: string
  startTime: string
  endTime: string
  location: string
  district: string
  status: DistributionStatus
  items: { itemId: string; qty: number }[]
  volunteers: string[]
  beneficiaries: string[]
  notes: string
  /** Item quantities are deducted from stock once, when the activity is completed. */
  stockDeducted: boolean
  recipientRecords?: Record<string, RecipientDistributionRecord>
}

export type DistributionApplicationStatus = "Pending" | "Approved" | "Rejected"

export interface DistributionApplication {
  id: string
  distributionId: string
  volunteerId: string
  status: DistributionApplicationStatus
  appliedAt: string
}
