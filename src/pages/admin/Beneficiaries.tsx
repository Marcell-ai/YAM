import { useMemo, useState } from "react"
import { BookUser, Pencil, Plus, Trash2 } from "lucide-react"
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  StatusBadge,
  Textarea,
} from "@/components/ui/ui"
import { Confirm, Modal } from "@/components/ui/overlay"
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
import { DISTRICTS } from "@/data/seed"
import {
  IC_RE,
  PHONE_RE,
  fmtDate,
  hideIc,
  maskIc,
  maskPhone,
} from "@/lib/format"
import type { Beneficiary, EligibilityStatus } from "@/types"

export function Beneficiaries() {
  const { state } = useStore()
  const loading = useFakeLoading()
  const [q, setQ] = useState("")
  const [district, setDistrict] = useState("")
  const [eligibility, setEligibility] = useState<EligibilityStatus | "">("")
  const [editing, setEditing] = useState<Beneficiary | "new" | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)
  const rows = useMemo(
    () =>
      state.beneficiaries.filter(
        (b) =>
          (!district || b.district === district) &&
          (!eligibility || b.eligibilityStatus === eligibility) &&
          (!q ||
            [b.name, b.ic, b.phone, b.address].some((x) =>
              x.toLowerCase().includes(q.toLowerCase()),
            )),
      ),
    [state.beneficiaries, q, district, eligibility],
  )
  const { page, pages, setPage, slice } = usePaged(
    rows,
    12,
    `${q}|${district}|${eligibility}`,
  )
  const received = (id: string) =>
    state.distributions.filter((d) => d.beneficiaries.includes(id))
  const viewing = state.beneficiaries.find((b) => b.id === viewId)

  return (
    <>
      <PageHeader
        eyebrow="Module 2 · Aid Distribution"
        title="Beneficiaries"
        subtitle="Maintain recipient records and review eligibility. Beneficiaries do not sign in to the system."
        actions={
          <Button onClick={() => setEditing("new")}>
            <Plus className="size-4" /> Register beneficiary
          </Button>
        }
      />
      <Card>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <SearchInput
            aria-label="Search beneficiaries"
            placeholder="Search name, IC, phone, address…"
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
            aria-label="Eligibility status"
            value={eligibility}
            onChange={(e) =>
              setEligibility(e.target.value as EligibilityStatus | "")
            }
          >
            <option value="">All eligibility statuses</option>
            <option value="Pending">Pending review</option>
            <option>Eligible</option>
            <option>Ineligible</option>
          </Select>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : !rows.length ? (
          <EmptyState
            icon={<BookUser className="size-6" />}
            title="No beneficiaries match"
            action={
              <Button onClick={() => setEditing("new")}>
                Register beneficiary
              </Button>
            }
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Beneficiary</Th>
                  <Th>IC number</Th>
                  <Th>District</Th>
                  <Th>Eligibility</Th>
                  <Th>Household</Th>
                  <Th>Aid received</Th>
                  <Th className="text-right">Registered</Th>
                </tr>
              </thead>
              <tbody>
                {slice.map((b) => (
                  <Tr key={b.id} onClick={() => setViewId(b.id)}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={b.name} size="sm" />
                        <div>
                          <p className="font-semibold">{b.name}</p>
                          <p className="text-xs text-ink-muted">{b.phone}</p>
                        </div>
                      </div>
                    </Td>
                    <Td className="tabular-nums text-ink-soft">
                      {hideIc(b.ic)}
                    </Td>
                    <Td className="text-ink-soft">{b.district}</Td>
                    <Td>
                      <EligibilityBadge status={b.eligibilityStatus} />
                    </Td>
                    <Td className="tabular-nums">{b.household}</Td>
                    <Td className="tabular-nums">
                      {received(b.id).length} activities
                    </Td>
                    <Td className="text-right text-ink-muted">
                      {fmtDate(b.registeredAt)}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
            <MobileList>
              {slice.map((b) => (
                <MobileItem key={b.id} onClick={() => setViewId(b.id)}>
                  <p className="font-semibold">{b.name}</p>
                  <p className="text-xs text-ink-muted">
                    {b.district} · household {b.household} ·{" "}
                    <EligibilityBadge status={b.eligibilityStatus} /> ·{" "}
                    {received(b.id).length} activities
                  </p>
                </MobileItem>
              ))}
            </MobileList>
            <Pagination
              page={page}
              pages={pages}
              onChange={setPage}
              total={rows.length}
              label="beneficiaries"
            />
          </>
        )}
      </Card>
      <BeneficiaryView
        beneficiary={viewing}
        onClose={() => setViewId(null)}
        onEdit={(b) => {
          setViewId(null)
          setEditing(b)
        }}
      />
      <BeneficiaryForm
        open={!!editing}
        initial={editing === "new" ? undefined : (editing ?? undefined)}
        onClose={() => setEditing(null)}
      />
    </>
  )
}

function BeneficiaryView({
  beneficiary: b,
  onClose,
  onEdit,
}: {
  beneficiary?: Beneficiary
  onClose: () => void
  onEdit: (b: Beneficiary) => void
}) {
  const { state, actions } = useStore()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const received = b
    ? state.distributions.filter((d) => d.beneficiaries.includes(b.id))
    : []
  return (
    <>
      <Modal
        open={!!b}
        onClose={onClose}
        title={b?.name ?? ""}
        subtitle={
          b ? `${b.district} · registered ${fmtDate(b.registeredAt)}` : ""
        }
        footer={
          b && (
            <>
              <Button
                variant="ghost"
                className="mr-auto text-rust-ink"
                onClick={() => setConfirm(true)}
              >
                <Trash2 className="size-4" /> Delete
              </Button>
              <Button variant="secondary" onClick={() => onEdit(b)}>
                <Pencil className="size-4" /> Edit
              </Button>
            </>
          )
        }
      >
        {b && (
          <div className="space-y-5 text-sm">
            <dl className="grid grid-cols-2 gap-3">
              {[
                ["IC number", hideIc(b.ic)],
                ["Phone", b.phone],
                ["Household size", String(b.household)],
                [
                  "Monthly household income",
                  b.monthlyIncome === undefined
                    ? "Not recorded"
                    : `RM ${b.monthlyIncome.toLocaleString("en-MY")}`,
                ],
                ["District", b.district],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-ink-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
              <div className="col-span-2 rounded-[10px] bg-surface-2/50 p-3">
                <dt className="text-xs text-ink-muted">Eligibility status</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-2 font-medium">
                  <EligibilityBadge status={b.eligibilityStatus} />
                  {b.eligibilityReviewedAt && (
                    <span className="text-xs text-ink-muted">
                      Reviewed {fmtDate(b.eligibilityReviewedAt)} by{" "}
                      {b.eligibilityReviewedBy ?? "Administrator"}
                    </span>
                  )}
                </dd>
                {b.eligibilityNote && (
                  <p className="mt-2 text-sm text-ink-soft">
                    {b.eligibilityNote}
                  </p>
                )}
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-ink-muted">Address</dt>
                <dd className="font-medium">{b.address}</dd>
              </div>
              {b.notes && (
                <div className="col-span-2">
                  <dt className="text-xs text-ink-muted">Notes</dt>
                  <dd>{b.notes}</dd>
                </div>
              )}
              {b.housePhoto && (
                <div className="col-span-2">
                  <dt className="mb-1 text-xs text-ink-muted">House photo</dt>
                  <dd>
                    <a
                      href={b.housePhoto.dataUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-medium underline"
                    >
                      <img
                        src={b.housePhoto.dataUrl}
                        alt={`House of ${b.name}`}
                        className="size-16 rounded-lg object-cover"
                      />
                      View {b.housePhoto.name}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            <div>
              <p className="mb-2 font-semibold">Aid received</p>
              {received.length ? (
                <ul className="space-y-1.5">
                  {received.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-[10px] bg-surface-2/50 px-3 py-2"
                    >
                      <span>
                        {d.title}{" "}
                        <span className="text-ink-muted">
                          · {fmtDate(d.date)}
                        </span>
                      </span>
                      <StatusBadge status={d.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-ink-muted">
                  Not included in any distribution yet.
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
      <Confirm
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete this beneficiary?"
        body="The record will be removed and taken off any distribution lists."
        confirmLabel="Delete"
        onConfirm={() => {
          if (b) actions.deleteBeneficiary(b.id)
          setConfirm(false)
          onClose()
          toast("Beneficiary deleted", { tone: "danger" })
        }}
      />
    </>
  )
}

function BeneficiaryForm({
  open,
  initial,
  onClose,
}: {
  open: boolean
  initial?: Beneficiary
  onClose: () => void
}) {
  const { actions } = useStore()
  const toast = useToast()
  const blank: Beneficiary = {
    id: "",
    name: "",
    ic: "",
    phone: "",
    address: "",
    district: "",
    household: 1,
    notes: "",
    registeredAt: "",
    eligibilityStatus: "Pending",
  }
  const [f, setF] = useState<Beneficiary>(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [photoError, setPhotoError] = useState("")
  const [lastOpen, setLastOpen] = useState(false)
  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) {
      setF(initial ?? blank)
      setErrors({})
      setPhotoError("")
    }
  }
  const set = <K extends keyof Beneficiary>(k: K, v: Beneficiary[K]) =>
    setF((x) => ({ ...x, [k]: v }))
  const save = () => {
    const e: Record<string, string> = {}
    if (f.name.trim().length < 3) e.name = "Enter the full name."
    if (!IC_RE.test(f.ic)) e.ic = "Use the format 900101-12-1234."
    if (!PHONE_RE.test(f.phone)) e.phone = "Use a format like 013-8825146."
    if (f.address.trim().length < 6) e.address = "Enter the address."
    if (!f.district) e.district = "Choose a district."
    if (f.household < 1) e.household = "At least 1."
    if (
      f.monthlyIncome !== undefined &&
      (!Number.isFinite(f.monthlyIncome) || f.monthlyIncome < 0)
    )
      e.monthlyIncome = "Enter a valid non-negative amount."
    if (f.eligibilityStatus === "Ineligible" && !f.eligibilityNote?.trim())
      e.eligibilityNote = "Add a reason for marking this record ineligible."
    setErrors(e)
    if (Object.keys(e).length)
      return document.getElementById(`b-${Object.keys(e)[0]}`)?.focus()
    const statusChanged =
      !initial || initial.eligibilityStatus !== f.eligibilityStatus
    const reviewed = f.eligibilityStatus !== "Pending"
    actions.saveBeneficiary({
      ...f,
      name: f.name.trim(),
      address: f.address.trim(),
      registeredAt: f.registeredAt || new Date().toISOString(),
      eligibilityReviewedAt: reviewed
        ? statusChanged
          ? new Date().toISOString()
          : f.eligibilityReviewedAt ?? new Date().toISOString()
        : undefined,
      eligibilityReviewedBy: reviewed ? "Administrator" : undefined,
      eligibilityNote: f.eligibilityNote?.trim() || undefined,
    })
    toast(initial ? "Beneficiary updated" : "Beneficiary registered", {
      body: f.name,
    })
    onClose()
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit beneficiary" : "Register beneficiary"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>
            {initial ? "Save changes" : "Register"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          required
          error={errors.name}
          id="b-name"
          className="sm:col-span-2"
        >
          {(id) => (
            <Input
              id={id}
              value={f.name}
              onChange={(e) => set("name", e.target.value)}
              aria-invalid={!!errors.name}
            />
          )}
        </Field>
        <Field label="IC number" required error={errors.ic} id="b-ic">
          {(id) => (
            <Input
              id={id}
              value={f.ic}
              onChange={(e) => set("ic", maskIc(e.target.value))}
              aria-invalid={!!errors.ic}
              placeholder="900101-12-1234"
            />
          )}
        </Field>
        <Field label="Phone" required error={errors.phone} id="b-phone">
          {(id) => (
            <Input
              id={id}
              value={f.phone}
              onChange={(e) => set("phone", maskPhone(e.target.value))}
              aria-invalid={!!errors.phone}
            />
          )}
        </Field>
        <Field
          label="Address"
          required
          error={errors.address}
          id="b-address"
          className="sm:col-span-2"
        >
          {(id) => (
            <Textarea
              id={id}
              rows={2}
              value={f.address}
              onChange={(e) => set("address", e.target.value)}
              aria-invalid={!!errors.address}
            />
          )}
        </Field>
        <Field
          label="District"
          required
          error={errors.district}
          id="b-district"
        >
          {(id) => (
            <Select
              id={id}
              value={f.district}
              onChange={(e) => set("district", e.target.value)}
              aria-invalid={!!errors.district}
            >
              <option value="">Choose district</option>
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Household size" error={errors.household} id="b-household">
          {(id) => (
            <Input
              id={id}
              type="number"
              min={1}
              value={f.household}
              onChange={(e) => set("household", Number(e.target.value))}
              aria-invalid={!!errors.household}
            />
          )}
        </Field>
        <Field
          label="Monthly household income (RM)"
          error={errors.monthlyIncome}
          id="b-monthlyIncome"
          hint="Record the total household income, if available."
        >
          {(id) => (
            <Input
              id={id}
              type="number"
              min={0}
              step="0.01"
              value={f.monthlyIncome ?? ""}
              onChange={(e) =>
                set(
                  "monthlyIncome",
                  e.target.value === "" ? undefined : Number(e.target.value),
                )
              }
              aria-invalid={!!errors.monthlyIncome}
            />
          )}
        </Field>
        <Field
          label="House photo"
          className="sm:col-span-2"
          hint="Required for recipients of an individual solar set. Images are kept only in this prototype session (max. 5 MB)."
        >
          {() => (
            <div className="space-y-2">
              <Input
                type="file"
                accept="image/*"
                aria-label="Upload house photo"
                aria-invalid={!!photoError}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  setPhotoError("")
                  if (!file) return
                  if (!file.type.startsWith("image/")) {
                    setPhotoError("Choose an image file.")
                    e.target.value = ""
                    return
                  }
                  if (file.size > 5 * 1024 * 1024) {
                    setPhotoError("The image must be 5 MB or smaller.")
                    e.target.value = ""
                    return
                  }
                  const reader = new FileReader()
                  reader.onerror = () =>
                    setPhotoError(
                      "The image could not be read. Please try another file.",
                    )
                  reader.onload = () => {
                    if (typeof reader.result === "string")
                      set("housePhoto", {
                        name: file.name,
                        dataUrl: reader.result,
                      })
                    else
                      setPhotoError(
                        "The image could not be read. Please try another file.",
                      )
                  }
                  reader.readAsDataURL(file)
                }}
              />
              {photoError && (
                <p className="text-xs font-medium text-rust-ink">
                  {photoError}
                </p>
              )}
              {f.housePhoto && (
                <div className="flex items-center gap-3">
                  <img
                    src={f.housePhoto.dataUrl}
                    alt={`House photo: ${f.housePhoto.name}`}
                    className="size-16 rounded-lg object-cover"
                  />
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">
                    {f.housePhoto.name}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => set("housePhoto", undefined)}
                  >
                    Remove
                  </Button>
                </div>
              )}
            </div>
          )}
        </Field>
        <Field
          label="Eligibility review"
          required
          className="sm:col-span-2"
          hint="Record the administrator's review outcome. Income and photos are supporting information; this prototype does not apply automatic eligibility thresholds."
        >
          {() => (
            <Select
              aria-label="Eligibility review"
              value={f.eligibilityStatus}
              onChange={(e) =>
                set(
                  "eligibilityStatus",
                  e.target.value as Beneficiary["eligibilityStatus"],
                )
              }
            >
              <option value="Pending">Pending review</option>
              <option>Eligible</option>
              <option>Ineligible</option>
            </Select>
          )}
        </Field>
        <Field
          label="Eligibility review note"
          error={errors.eligibilityNote}
          className="sm:col-span-2"
          hint={
            f.eligibilityStatus === "Ineligible"
              ? "Required when marking a beneficiary ineligible."
              : "Optional supporting note; do not treat income or photos as automatic criteria."
          }
        >
          {(id) => (
            <Textarea
              id={id}
              rows={2}
              value={f.eligibilityNote ?? ""}
              onChange={(e) => set("eligibilityNote", e.target.value)}
              aria-invalid={!!errors.eligibilityNote}
            />
          )}
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          {(id) => (
            <Textarea
              id={id}
              rows={2}
              value={f.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="e.g. Elderly living alone"
            />
          )}
        </Field>
      </div>
    </Modal>
  )
}

function EligibilityBadge({ status }: { status: EligibilityStatus }) {
  const tone: Record<EligibilityStatus, "success" | "warning" | "danger"> = {
    Pending: "warning",
    Eligible: "success",
    Ineligible: "danger",
  }
  const label: Record<EligibilityStatus, string> = {
    Pending: "Pending review",
    Eligible: "Eligible",
    Ineligible: "Ineligible",
  }
  return (
    <Badge tone={tone[status]} dot>{label[status]}</Badge>
  )
}
