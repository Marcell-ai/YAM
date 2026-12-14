import { useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router"
import { Check, Mail, MapPin, Phone, Users, X } from "lucide-react"
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dl,
  EmptyState,
  Field,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  StatusBadge,
  Switch,
  Tabs,
} from "@/components/ui/ui"
import { Drawer, Modal } from "@/components/ui/overlay"
import {
  MobileItem,
  MobileList,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
} from "@/components/ui/table"
import { useStore } from "@/store/store"
import { useToast } from "@/app/providers"
import { useFakeLoading, usePaged } from "@/lib/hooks"
import { DAYS, DISTRICTS, SKILLS } from "@/data/seed"
import { fmtDate, hideIc, timeAgo } from "@/lib/format"
import type { Day, Volunteer, VolunteerStatus } from "@/types"

type TabV = VolunteerStatus | "All"
const REASONS = [
  "Incomplete contact details.",
  "Unable to verify identity.",
  "Under minimum age of 18.",
  "Duplicate application.",
]

export function Volunteers() {
  const { state } = useStore()
  const [params] = useSearchParams()
  const loading = useFakeLoading()
  const [tab, setTab] = useState<TabV>(params.get("tab") as TabV || "All")
  const [q, setQ] = useState("")
  const [district, setDistrict] = useState("")
  const [skill, setSkill] = useState("")
  const [activity, setActivity] = useState("")
  const [availabilityDay, setAvailabilityDay] = useState<Day | "">("")
  const [openId, setOpenId] = useState<string | null>(params.get("id"))
  useEffect(() => {
    if (params.get("tab")) setTab(params.get("tab") as TabV)
    if (params.get("id")) setOpenId(params.get("id"))
  }, [params])

  const filtered = useMemo(
    () =>
      state.volunteers.filter(
        (v) =>
          (tab === "All" || v.status === tab) &&
          (!district || v.district === district) &&
          (!skill || v.skills.includes(skill)) &&
          (!activity || (v.status === "Approved" && v.activity === activity)) &&
          (!availabilityDay || !!v.availability[availabilityDay]) &&
          (!q ||
            [v.name, v.email, v.phone, v.ic].some((x) =>
              x.toLowerCase().includes(q.toLowerCase()),
            )),
      ),
    [state.volunteers, tab, district, skill, activity, availabilityDay, q],
  )
  const { page, pages, setPage, slice } = usePaged(
    filtered,
    10,
    `${tab}|${q}|${district}|${skill}|${activity}|${availabilityDay}`,
  )
  const current = state.volunteers.find((v) => v.id === openId) ?? null

  return (
    <>
      <PageHeader
        eyebrow="Module 1 · Volunteer Registration"
        title="Volunteers"
        subtitle="Review applications, set volunteer status and search the volunteer list."
      />
      <Tabs
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={(["All", "Pending", "Approved", "Rejected"] as TabV[]).map(
          (t) => ({
            value: t,
            label: t === "Pending" ? "Applications" : t,
            count:
              t === "All"
                ? state.volunteers.length
                : state.volunteers.filter((v) => v.status === t).length,
          }),
        )}
      />
      <Card>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <SearchInput
            aria-label="Search volunteers"
            placeholder="Search name, IC, email, phone…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Select
            aria-label="District"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          >
            <option value="">All districts</option>
            {DISTRICTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </Select>
          <Select
            aria-label="Skill"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
          >
            <option value="">All skills</option>
            {SKILLS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
          <Select
            aria-label="Volunteer status"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
          >
            <option value="">Active and inactive</option>
            <option>Active</option>
            <option>Inactive</option>
          </Select>
          <Select
            aria-label="Availability"
            value={availabilityDay}
            onChange={(e) => setAvailabilityDay(e.target.value as Day | "")}
          >
            <option value="">Any availability</option>
            {DAYS.map((day) => (
              <option key={day} value={day}>
                Available {day}
              </option>
            ))}
          </Select>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : !filtered.length ? (
          <EmptyState
            icon={<Users className="size-6" />}
            title={
              tab === "Pending"
                ? "No applications waiting"
                : "No volunteers match"
            }
            body={
              tab === "Pending"
                ? "New registrations appear here."
                : "Try a different search or filter."
            }
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Volunteer</Th>
                  <Th>District</Th>
                  <Th>Skills</Th>
                  <Th>Application</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Applied</Th>
                </tr>
              </thead>
              <tbody>
                {slice.map((v) => (
                  <Tr key={v.id} onClick={() => setOpenId(v.id)}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={v.name} />
                        <div>
                          <p className="font-semibold">{v.name}</p>
                          <p className="text-xs text-ink-muted">{v.phone}</p>
                        </div>
                      </div>
                    </Td>
                    <Td className="text-ink-soft">{v.district}</Td>
                    <Td>
                      <div className="flex max-w-[260px] flex-wrap gap-1">
                        {v.skills.slice(0, 2).map((s) => (
                          <span
                            key={s}
                            className="rounded-full bg-surface-2 px-2 py-0.5 text-xs"
                          >
                            {s}
                          </span>
                        ))}
                        {v.skills.length > 2 && (
                          <span className="px-1 text-xs text-ink-muted">
                            +{v.skills.length - 2}
                          </span>
                        )}
                      </div>
                    </Td>
                    <Td>
                      <StatusBadge status={v.status} />
                    </Td>
                    <Td>
                      {v.status === "Approved" ? (
                        <StatusBadge status={v.activity} />
                      ) : (
                        <span className="text-ink-muted">-</span>
                      )}
                    </Td>
                    <Td className="text-right text-ink-muted">
                      {timeAgo(v.appliedAt)}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            <MobileList>
              {slice.map((v) => (
                <MobileItem key={v.id} onClick={() => setOpenId(v.id)}>
                  <div className="flex items-center gap-3">
                    <Avatar name={v.name} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{v.name}</p>
                      <p className="truncate text-xs text-ink-muted">
                        {v.district} · {v.skills.slice(0, 2).join(", ")}
                      </p>
                    </div>
                    <StatusBadge
                      status={v.status === "Approved" ? v.activity : v.status}
                    />
                  </div>
                </MobileItem>
              ))}
            </MobileList>
            <Pagination
              page={page}
              pages={pages}
              onChange={setPage}
              total={filtered.length}
              label="volunteers"
            />
          </>
        )}
      </Card>
      <VolunteerDrawer volunteer={current} onClose={() => setOpenId(null)} />
    </>
  )
}

function VolunteerDrawer({
  volunteer,
  onClose,
}: {
  volunteer: Volunteer | null
  onClose: () => void
}) {
  const { state, actions } = useStore()
  const toast = useToast()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState(REASONS[0])
  const last = useRef(volunteer)
  if (volunteer) last.current = volunteer
  const v = volunteer ?? last.current
  if (!v) return null
  const assigned = state.distributions.filter((d) =>
    d.volunteers.includes(v.id),
  )

  return (
    <>
      <Drawer
        open={!!volunteer}
        onClose={onClose}
        title={v.name}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={v.status} />{" "}
            {v.status === "Approved" && <StatusBadge status={v.activity} />}{" "}
            Applied {fmtDate(v.appliedAt)}
          </span>
        }
        footer={
          v.status === "Approved" ? (
            <div className="flex w-full items-center justify-between">
              <Switch
                checked={v.activity === "Active"}
                onChange={(on) => {
                  actions.setActivity(v.id, on ? "Active" : "Inactive")
                  toast(`${v.name} set to ${on ? "Active" : "Inactive"}`)
                }}
                label={
                  v.activity === "Active"
                    ? "Active (can apply)"
                    : "Inactive"
                }
              />
            </div>
          ) : (
            <>
              {v.status === "Pending" && (
                <Button
                  variant="ghost"
                  className="text-rust-ink"
                  onClick={() => setRejecting(true)}
                >
                  <X className="size-4" /> Reject
                </Button>
              )}
              <Button
                onClick={() => {
                  actions.reviewVolunteer(v.id, "Approved")
                  toast(`${v.name} approved`, {
                    body: "They can now sign in and apply to distributions.",
                  })
                }}
              >
                <Check className="size-4" /> Approve application
              </Button>
            </>
          )
        }
      >
        <div className="space-y-6">
          {v.status === "Rejected" && v.rejectReason && (
            <p className="rounded-[10px] bg-rust/10 px-3.5 py-2.5 text-sm text-rust-ink">
              Rejected: {v.rejectReason}
            </p>
          )}
          <section className="rounded-[12px] border border-line bg-surface p-4">
            <h3 className="mb-3 text-sm font-semibold">Personal details</h3>
            <Dl
              items={[
                ["IC number", hideIc(v.ic)],
                ["Gender", v.gender],
                ["Date of birth", fmtDate(v.dob)],
                ["District", v.district],
                ["Occupation / field of work", v.occupation || "Not recorded"],
              ]}
            />
          </section>
          <section className="rounded-[12px] border border-line bg-surface p-4">
            <h3 className="mb-3 text-sm font-semibold">Contact information</h3>
            <Dl
              items={[
                [
                  "Phone",
                  <span className="inline-flex items-center gap-1">
                    <Phone className="size-3" />
                    {v.phone}
                  </span>,
                ],
                [
                  "Email",
                  <span className="inline-flex items-center gap-1 break-all">
                    <Mail className="size-3 shrink-0" />
                    {v.email}
                  </span>,
                ],
                [
                  "Address",
                  <span className="inline-flex items-start gap-1">
                    <MapPin className="mt-0.5 size-3 shrink-0" />
                    {v.address}
                  </span>,
                ],
                [
                  "Emergency contact",
                  `${v.emergency.name} (${v.emergency.relation}) · ${v.emergency.phone}`,
                ],
              ]}
            />
          </section>
          <section className="rounded-[12px] border border-line bg-surface p-4">
            <h3 className="text-sm font-semibold">Self-reported initial skills</h3>
            <p className="mt-1 text-xs text-ink-muted">
              Submitted by the volunteer; review before adding verified skills.
            </p>
            {v.selfReportedSkills?.length ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {v.selfReportedSkills.map((skill) => (
                  <Badge key={skill} tone="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-muted">
                No initial skills were selected.
              </p>
            )}
          </section>
          <SkillAssessment
            volunteer={v}
            onSave={(skills) => actions.updateVolunteer(v.id, { skills })}
          />
          <section>
            <h3 className="mb-2 text-sm font-semibold">Availability</h3>
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {DAYS.map((d) => (
                <div
                  key={d}
                  className={`rounded-[8px] px-1 py-2 ${
                    v.availability[d]
                      ? "bg-sage/20 text-sage-ink"
                      : "bg-surface-2/60 text-ink-muted"
                  }`}
                >
                  <p className="font-semibold">{d}</p>
                  <p className="mt-0.5 text-[10px] leading-tight">
                    {v.availability[d]?.replace("–", "–\u200b") ?? "-"}
                  </p>
                </div>
              ))}
            </div>
          </section>
          {v.status === "Approved" && (
            <section>
              <h3 className="mb-2 text-sm font-semibold">
                Assigned distributions
              </h3>
              {assigned.length ? (
                <ul className="space-y-1.5">
                  {assigned.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-[10px] bg-surface px-3 py-2 text-sm"
                    >
                      <span className="truncate">
                        {d.title}{" "}
                        <span className="text-ink-muted">
                          ·{" "}
                          {fmtDate(d.date, { day: "numeric", month: "short" })}
                        </span>
                      </span>
                      <StatusBadge status={d.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-muted">
                  Not assigned to any activity yet.
                </p>
              )}
            </section>
          )}
        </div>
      </Drawer>
      <Modal
        open={rejecting}
        onClose={() => setRejecting(false)}
        title="Reject this application?"
        subtitle={v.name}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejecting(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                actions.reviewVolunteer(v.id, "Rejected", reason)
                setRejecting(false)
                toast("Application rejected", { tone: "danger", body: v.name })
              }}
            >
              Reject application
            </Button>
          </>
        }
      >
        <Field label="Reason">
          {(id) => (
            <Select
              id={id}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              {REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          )}
        </Field>
      </Modal>
    </>
  )
}

function SkillAssessment({
  volunteer,
  onSave,
}: {
  volunteer: Volunteer
  onSave: (skills: string[]) => void
}) {
  const toast = useToast()
  const [skills, setSkills] = useState(volunteer.skills)
  useEffect(() => setSkills(volunteer.skills), [volunteer.id, volunteer.skills])
  const changed =
    skills.length !== volunteer.skills.length ||
    skills.some((skill) => !volunteer.skills.includes(skill))

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Skills assessed by YAM</h3>
          <p className="text-xs text-ink-muted">
            Based on work background and observations.
          </p>
        </div>
        {changed && (
          <Button
            size="sm"
            onClick={() => {
              onSave(skills)
              toast("Volunteer skills updated")
            }}
          >
            Save assessment
          </Button>
        )}
      </div>
      {volunteer.occupation && (
        <p className="mb-2 text-xs text-ink-soft">
          Work background: {volunteer.occupation}
        </p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {SKILLS.map((skill) => {
          const selected = skills.includes(skill)
          return (
            <button
              key={skill}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                setSkills((current) =>
                  selected
                    ? current.filter((value) => value !== skill)
                    : [...current, skill],
                )
              }
              className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                selected
                  ? "border-sage bg-sage/15 text-sage-ink"
                  : "border-line text-ink-muted hover:border-ink-muted"
              }`}
            >
              {skill}
            </button>
          )
        })}
      </div>
    </section>
  )
}
