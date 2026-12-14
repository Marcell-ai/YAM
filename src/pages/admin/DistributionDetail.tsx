import { useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import {
  ArrowLeft,
  ArrowRight,
  BookUser,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Pencil,
  Trash2,
  X,
} from "lucide-react"
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Input,
  PageHeader,
  SearchInput,
  Select,
  StatusBadge,
} from "@/components/ui/ui"
import { Confirm, Modal } from "@/components/ui/overlay"
import { useStore } from "@/store/store"
import { useToast } from "@/app/providers"
import { DISTRICTS } from "@/data/seed"
import { cn, fmtDate } from "@/lib/format"
import type {
  DistributionStatus,
  RecipientDistributionRecord,
} from "@/types"
import { DistributionForm } from "./DistributionForm"
import { isAvailableForDistribution, itemOf } from "./distributionUtils"

const FLOW: DistributionStatus[] = ["Planned", "In progress", "Completed"]

export function DistributionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, actions } = useStore()
  const toast = useToast()
  const d = state.distributions.find((x) => x.id === id)
  const [editing, setEditing] = useState(false)
  const [picker, setPicker] = useState(false)
  const [advance, setAdvance] = useState(false)
  const [del, setDel] = useState(false)

  if (!d)
    return (
      <Card>
        <EmptyState
          icon={<MapPin className="size-6" />}
          title="Activity not found"
          action={
            <Link to="/admin/distributions" className="font-semibold underline">
              Back to distributions
            </Link>
          }
        />
      </Card>
    )
  const step = FLOW.indexOf(d.status)
  const next = FLOW[step + 1]
  const locked = d.status === "Completed"
  const team = d.volunteers
    .map((v) => state.volunteers.find((x) => x.id === v))
    .filter((v) => !!v)
  const pendingApplications = state.distributionApplications.flatMap((application) => {
    if (application.distributionId !== d.id || application.status !== "Pending") return []
    const volunteer = state.volunteers.find((v) => v.id === application.volunteerId)
    return volunteer ? [{ application, volunteer }] : []
  })
  const recipients = d.beneficiaries
    .map((b) => state.beneficiaries.find((x) => x.id === b))
    .filter((b) => !!b)
  const isSolarActivity = d.items.some(
    (x) =>
      state.items.find((item) => item.id === x.itemId)?.category ===
      "Solar sets",
  )

  return (
    <>
      <Link
        to="/admin/distributions"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Distributions
      </Link>
      <PageHeader
        eyebrow={d.code}
        title={d.title}
        subtitle={d.notes || undefined}
        actions={
          <>
            {d.status === "Planned" && (
              <Button
                variant="ghost"
                className="text-rust-ink"
                onClick={() => setDel(true)}
              >
                <Trash2 className="size-4" /> Delete
              </Button>
            )}
            {!locked && (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil className="size-4" /> Edit
              </Button>
            )}
            {next && (
              <Button onClick={() => setAdvance(true)}>
                {next === "Completed" ? (
                  <Check className="size-4" />
                ) : (
                  <ArrowRight className="size-4" />
                )}{" "}
                Mark {next.toLowerCase()}
              </Button>
            )}
          </>
        }
      />

      {/* Status tracker */}
      <Card className="mb-4 p-5">
        <ol className="grid grid-cols-3 gap-2">
          {FLOW.map((s, i) => (
            <li key={s} className="flex flex-col gap-2">
              <div
                className={cn(
                  "h-1.5 rounded-full transition-colors duration-500",
                  i <= step
                    ? s === "In progress" && i === step
                      ? "bg-live"
                      : "bg-primary"
                    : "bg-surface-2",
                )}
              />
              <span
                className={cn(
                  "flex items-center gap-1.5 text-sm font-medium",
                  i <= step ? "text-ink" : "text-ink-muted",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full text-[10px]",
                    i < step || (locked && i === step)
                      ? "bg-primary text-on-primary"
                      : i === step
                        ? "border border-ink"
                        : "border border-line",
                  )}
                >
                  {i < step || (locked && i === step) ? (
                    <Check className="size-3" />
                  ) : (
                    i + 1
                  )}
                </span>
                {s}
              </span>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="p-5">
          <h3 className="mb-4 text-[17px] font-semibold">Details</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2.5">
              <CalendarDays className="size-4 text-ink-muted" />{" "}
              {fmtDate(d.date, {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="size-4 text-ink-muted" /> {d.startTime} –{" "}
              {d.endTime}
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="size-4 text-ink-muted" /> {d.location},{" "}
              {d.district}
            </li>
          </ul>
        </Card>
        <Card>
          <CardHeader
            title="Items and quantities"
            subtitle={
              locked
                ? "Deducted from stock on completion"
                : "Reserved from stock until completed"
            }
          />
          <ul className="p-5 pt-3 text-sm">
            {d.items.map((x) => {
              const it = itemOf(state, x.itemId)
              return (
                <li
                  key={x.itemId}
                  className="flex items-center justify-between gap-3 border-b border-line/60 py-2.5 last:border-0"
                >
                  <span>
                    {it?.name ?? "Deleted item"}{" "}
                    <span className="text-xs text-ink-muted">
                      · {it?.category}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {x.qty} {it?.unit}
                  </span>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Volunteers"
            subtitle={`${team.length} assigned`}
          />
          <ul className="max-h-[420px] overflow-y-auto p-3">
            {team.map((v) => (
              <li
                key={v.id}
                className="flex items-center gap-3 rounded-[10px] px-2.5 py-2"
              >
                <Avatar name={v.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{v.name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {v.district} · {v.skills.slice(0, 2).join(", ")}
                  </p>
                </div>
                {isAvailableForDistribution(v, d) ? (
                  <Badge tone="success">Available for activity</Badge>
                ) : (
                  <Badge tone="warning">Unavailable at activity time</Badge>
                )}
              </li>
            ))}
            {!team.length && (
              <p className="px-2 py-6 text-center text-sm text-ink-muted">
                No volunteers assigned yet.
              </p>
            )}
          </ul>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader
            title="Volunteer applications"
            subtitle={`${pendingApplications.length} awaiting approval`}
          />
          {pendingApplications.length ? (
            <ul className="divide-y divide-line px-5">
              {pendingApplications.map(({ application, volunteer }) => {
                const eligible = !locked && volunteer.status === "Approved" && volunteer.activity === "Active"
                return (
                  <li key={application.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar name={volunteer.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{volunteer.name}</p>
                      <p className="truncate text-xs text-ink-muted">
                        {volunteer.district} · {volunteer.skills.slice(0, 2).join(", ")}
                      </p>
                    </div>
                    <StatusBadge status={application.status} />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-rust-ink"
                      onClick={() => {
                        actions.reviewDistributionApplication(application.id, "Rejected")
                        toast("Volunteer application rejected", { tone: "danger", body: volunteer.name })
                      }}
                    >
                      <X className="size-4" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      disabled={!eligible}
                      onClick={() => {
                        actions.reviewDistributionApplication(application.id, "Approved")
                        toast("Volunteer application approved", { body: `${volunteer.name} added to ${d.code}` })
                      }}
                    >
                      <Check className="size-4" /> Approve
                    </Button>
                    {!eligible && (
                      <p className="basis-full text-xs text-ink-muted">
                        {locked
                          ? "This activity is completed and cannot accept volunteers."
                          : "Only approved, active volunteers can be added to an activity."}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="px-5 py-5 text-sm text-ink-muted">No volunteer applications awaiting review.</p>
          )}
        </Card>
        <Card>
          <CardHeader
            title="Beneficiaries"
            subtitle={`${recipients.length} recipients`}
            action={
              !locked && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setPicker(true)}
                >
                  <BookUser className="size-4" /> Select
                </Button>
              )
            }
          />
          <ul className="max-h-[420px] overflow-y-auto p-3">
            {recipients.map((b) => (
              <li
                key={b.id}
                className="flex items-center gap-3 rounded-[10px] px-2.5 py-2"
              >
                <Avatar name={b.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{b.name}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {b.address} · household {b.household}
                  </p>
                </div>
              </li>
            ))}
            {!recipients.length && (
              <p className="px-2 py-6 text-center text-sm text-ink-muted">
                No beneficiaries selected yet.
              </p>
            )}
          </ul>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader
            title="Delivery & receipt records"
            subtitle="Record the delivery date and recipient-confirmed receipt for each beneficiary. Solar activities also require an installation date."
          />
          <ul className="divide-y divide-line px-5">
            {recipients.map((b) => {
              const record: RecipientDistributionRecord =
                d.recipientRecords?.[b.id] ?? {
                  deliveredOn: "",
                  ...(isSolarActivity ? { installedOn: "" } : {}),
                  receiptConfirmed: false,
                }
              const updateRecord = (
                patch: Partial<RecipientDistributionRecord>,
              ) =>
                actions.saveDistribution({
                  ...d,
                  recipientRecords: {
                    ...d.recipientRecords,
                    [b.id]: { ...record, ...patch },
                  },
                })
              return (
                <li
                  key={b.id}
                  className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_150px_150px_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{b.name}</p>
                    <p className="text-xs text-ink-muted">
                      Household {b.household}
                      {isSolarActivity && (
                        <>
                          {" "}· Income{" "}
                          {b.monthlyIncome === undefined
                            ? "not recorded"
                            : `RM ${b.monthlyIncome.toLocaleString("en-MY")}`}{" "}
                          · House photo {b.housePhoto ? "on file" : "missing"}
                        </>
                      )}
                    </p>
                  </div>
                  <label className="text-xs text-ink-muted">
                    Delivery date
                    <Input
                      type="date"
                      value={record.deliveredOn}
                      disabled={locked}
                      onChange={(e) =>
                        updateRecord({
                          deliveredOn: e.target.value,
                          receiptConfirmed:
                            e.target.value === record.deliveredOn
                              ? record.receiptConfirmed
                              : false,
                        })
                      }
                      className="mt-1"
                    />
                  </label>
                  {isSolarActivity && (
                    <label className="text-xs text-ink-muted">
                      Installation date
                      <Input
                        type="date"
                        value={record.installedOn ?? ""}
                        disabled={locked}
                        onChange={(e) =>
                          updateRecord({
                            installedOn: e.target.value,
                            receiptConfirmed:
                              e.target.value === record.installedOn
                                ? record.receiptConfirmed
                                : false,
                          })
                        }
                        className="mt-1"
                      />
                    </label>
                  )}
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={record.receiptConfirmed}
                      disabled={locked || !record.deliveredOn}
                      onChange={(e) =>
                        updateRecord({ receiptConfirmed: e.target.checked })
                      }
                      className="size-4 accent-[var(--ink)]"
                    />
                    Receipt confirmed
                  </label>
                </li>
              )
            })}
            {!recipients.length && (
              <li className="py-5 text-sm text-ink-muted">
                Select recipients before recording delivery details.
              </li>
            )}
          </ul>
        </Card>
      </div>

      <DistributionForm
        open={editing}
        onClose={() => setEditing(false)}
        initial={d}
      />
      {picker && <Picker key={d.id} distributionId={d.id} onClose={() => setPicker(false)} />}
      <Confirm
        open={advance}
        onClose={() => setAdvance(false)}
        danger={false}
        title={`Mark as ${next?.toLowerCase()}?`}
        body={
          next === "Completed"
            ? "Only eligible beneficiaries can remain assigned. Each recipient needs a delivery date and confirmed receipt before this activity can be completed. Solar activities also require installation details. Stock quantities will then be deducted and the record locked."
            : "Only beneficiaries marked Eligible can be assigned while this activity is in progress."
        }
        confirmLabel={`Mark ${next?.toLowerCase()}`}
        onConfirm={() => {
          if (
            (next === "In progress" || next === "Completed") &&
            recipients.some((b) => b.eligibilityStatus !== "Eligible")
          ) {
            setAdvance(false)
            toast("Review beneficiary eligibility first", {
              tone: "danger",
              body: "Remove pending or ineligible beneficiaries, or update their eligibility review, before advancing this activity.",
            })
            return
          }
          if (next === "Completed") {
            const missingDeliveryRecords = recipients.filter((b) => {
              const record = d.recipientRecords?.[b.id]
              return !record?.deliveredOn || !record.receiptConfirmed
            })
            const missingSolarRecords = isSolarActivity
              ? recipients.filter((b) => {
                  const record = d.recipientRecords?.[b.id]
                  return (
                    b.monthlyIncome === undefined ||
                    !b.housePhoto ||
                    !record?.installedOn
                  )
                })
              : []
            if (
              !recipients.length ||
              missingDeliveryRecords.length ||
              missingSolarRecords.length
            ) {
              setAdvance(false)
              toast("Distribution records are incomplete", {
                tone: "info",
                body: !recipients.length
                  ? "Select at least one beneficiary before completing this activity."
                  : missingDeliveryRecords.length
                    ? "Each recipient needs a delivery date and confirmed receipt."
                    : "Solar recipients also need household income, a house photo and an installation date.",
              })
              return
            }
          }
          if (next) actions.setDistributionStatus(d.id, next)
          setAdvance(false)
          toast(`${d.code} is now ${next}`, {
            body:
              next === "Completed" ? "Stock quantities updated." : undefined,
          })
        }}
      />
      <Confirm
        open={del}
        onClose={() => setDel(false)}
        title="Delete this activity?"
        body="The planned activity and its assignments will be removed. Reserved items are released."
        confirmLabel="Delete"
        onConfirm={() => {
          actions.deleteDistribution(d.id)
          toast("Activity deleted", { tone: "danger" })
          navigate("/admin/distributions")
        }}
      />
    </>
  )
}

function Picker({ distributionId, onClose }: { distributionId: string; onClose: () => void }) {
  const { state, actions } = useStore()
  const toast = useToast()
  const d = state.distributions.find((x) => x.id === distributionId)!
  const [sel, setSel] = useState<string[]>(d.beneficiaries)
  const [q, setQ] = useState("")
  const [district, setDistrict] = useState(d.district)

  const list = useMemo(() => {
    const s = q.toLowerCase()
    return state.beneficiaries
      .filter(
        (b) =>
          (b.eligibilityStatus === "Eligible" || d.beneficiaries.includes(b.id)) &&
          (!district || b.district === district) &&
          (!s || [b.name, b.ic, b.address].some((value) => value.toLowerCase().includes(s))),
      )
      .map((b) => ({
        id: b.id,
        name: b.name,
        meta: `${b.address} · household ${b.household} · ${b.eligibilityStatus}`,
      }))
  }, [state.beneficiaries, district, q, d])

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Select beneficiaries"
      subtitle={`${sel.length} selected. Only beneficiaries marked Eligible can be assigned.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (sel.some((id) => state.beneficiaries.find((b) => b.id === id)?.eligibilityStatus !== "Eligible")) {
                toast("Review beneficiary eligibility first", {
                  tone: "danger",
                  body: "Only beneficiaries marked Eligible can be assigned to a new aid activity.",
                })
                return
              }
              actions.saveDistribution({ ...d, beneficiaries: sel })
              toast("Beneficiaries updated", { body: `${sel.length} on ${d.code}` })
              onClose()
            }}
          >
            <Check className="size-4" /> Save
          </Button>
        </>
      }
    >
      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        <SearchInput
          aria-label="Search"
          placeholder="Search name…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select
          aria-label="District"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        >
          <option value="">Any district</option>
          {DISTRICTS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </Select>
      </div>
      {!list.length ? (
        <EmptyState
          icon={<BookUser className="size-6" />}
          title="Nobody matches"
          body="Try another district or remove a filter."
        />
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {list.map((p) => {
            const on = sel.includes(p.id)
            return (
              <li key={p.id}>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-[12px] border p-3 transition-colors",
                    on
                      ? "border-ink bg-surface-2/60"
                      : "border-line hover:border-ink-muted/60",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      setSel((s) =>
                        on ? s.filter((x) => x !== p.id) : [...s, p.id],
                      )
                    }
                    className="size-4 accent-[var(--ink)]"
                  />
                  <Avatar name={p.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p className="truncate text-xs text-ink-muted">{p.meta}</p>
                  </div>
                </label>
              </li>
            )
          })}
        </ul>
      )}
    </Modal>
  )
}
