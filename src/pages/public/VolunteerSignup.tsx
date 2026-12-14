import { useState } from "react"
import { Link, useNavigate } from "react-router"
import {
  Button,
  Checkbox,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/ui/ui"
import { useStore } from "@/store/store"
import {
  createPasswordCredential,
  type PasswordCredential,
} from "@/lib/credentials"
import { DAYS, DISTRICTS, SKILLS, SLOTS } from "@/data/seed"
import { IC_RE, PHONE_RE, cn, maskIc, maskPhone } from "@/lib/format"
import type { Day } from "@/types"
import { useLanguage } from "@/app/i18n"
import { PublicHero, Sheet, SuccessPanel, focusFirst } from "./shared"
import { IMG } from "./Landing"

const blank = {
  name: "",
  ic: "",
  gender: "" as "" | "Male" | "Female",
  dob: "",
  phone: "",
  email: "",
  address: "",
  district: "",
  occupation: "",
  selfReportedSkills: [] as string[],
  eName: "",
  eRelation: "",
  ePhone: "",
  availability: {
    Mon: null,
    Tue: null,
    Wed: null,
    Thu: null,
    Fri: null,
    Sat: SLOTS[1],
    Sun: SLOTS[0],
  } as Record<Day, string | null>,
  password: "",
  confirm: "",
  consent: false,
}

export function VolunteerSignup() {
  const { state, actions } = useStore()
  const navigate = useNavigate()
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [f, setF] = useState(blank)
  const set = <K extends keyof typeof f>(k: K, v: typeof f[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    if (errors[k]) setErrors(({ [k]: _, ...r }) => r)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 3)
      er.name = "Enter your full name as in your IC."
    if (!IC_RE.test(f.ic)) er.ic = "Use the format 900101-12-1234."
    if (!f.gender) er.gender = "Choose one."
    if (!f.dob) er.dob = "Enter your date of birth."
    if (!PHONE_RE.test(f.phone))
      er.phone = "Use a Malaysian mobile number, e.g. 013-8825146."
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email."
    else if (
      state.volunteers.some(
        (v) => v.email.toLowerCase() === f.email.trim().toLowerCase(),
      )
    )
      er.email = "This email is already registered."
    if (f.address.trim().length < 6) er.address = "Enter your home address."
    if (!f.district) er.district = "Choose your district."
    if (f.occupation.trim().length < 2)
      er.occupation = "Enter your occupation or field of work."
    if (f.eName.trim().length < 2) er.eName = "Enter an emergency contact."
    if (!PHONE_RE.test(f.ePhone)) er.ePhone = "Use a format like 019-8123304."
    if (f.password.length < 8) er.password = "Use at least 8 characters."
    if (f.confirm !== f.password) er.confirm = "Passwords don't match."
    if (!f.consent)
      er.consent = "Please agree to the volunteer code of conduct."
    setErrors(er)
    focusFirst(er)
    if (Object.keys(er).length) return
    setSubmitting(true)
    let credential: PasswordCredential
    try {
      credential = await createPasswordCredential(f.password)
    } catch {
      setSubmitting(false)
      const message =
        "Secure sign-in could not be set up in this browser. Please try again."
      setErrors({ password: message })
      focusFirst({ password: message })
      return
    }
    actions.registerVolunteer(
      {
        name: f.name.trim(),
        ic: f.ic,
        gender: f.gender as "Male" | "Female",
        dob: f.dob,
        phone: f.phone,
        email: f.email.trim(),
        address: f.address.trim(),
        district: f.district,
        occupation: f.occupation.trim(),
        selfReportedSkills: f.selfReportedSkills,
        skills: [],
        availability: f.availability,
        emergency: {
          name: f.eName.trim(),
          relation: f.eRelation.trim() || "-",
          phone: f.ePhone,
        },
      },
      credential,
    )
    setSubmitting(false)
    setDone(true)
  }

  const section = (title: string, n: number) => (
    <h2 className="mb-5 flex items-center gap-3 text-xl font-bold">
      <span className="grid size-7 place-items-center rounded-full bg-primary text-xs font-semibold text-on-primary">
        {n}
      </span>
      {title}
    </h2>
  )

  return (
    <>
      <PublicHero
        eyebrow="Pendaftaran Sukarelawan"
        title="Register as a volunteer."
        muted="We'll review it quickly."
        intro="Your application goes to a YAM Sabah administrator for review. Once approved you can sign in, update your profile and be assigned to aid distribution activities."
        aside={
          <img
            src={IMG.boxes}
            alt="Volunteers standing in front of stacked cardboard boxes"
            className="hidden h-64 w-full rounded-t-full bg-surface-2 object-cover grayscale lg:block"
          />
        }
      />
      <section className="mx-auto max-w-[880px] px-5 pb-24 md:px-8">
        <Sheet>
          {done ? (
            <SuccessPanel
              title="Application submitted"
              body={
                <>
                  Thank you. Your application is now{" "}
                  <strong className="text-ink">pending review</strong>. You can
                  sign in with {f.email} once an administrator approves it.
                </>
              }
            >
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setF(blank)
                    setDone(false)
                  }}
                >
                  Register another
                </Button>
                <Button variant="secondary" onClick={() => navigate("/login")}>
                  Go to sign in
                </Button>
              </div>
            </SuccessPanel>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-10">
              <div>
                {section("Personal details", 1)}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Full name (as in IC)"
                    required
                    error={errors.name}
                    id="f-name"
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
                  <Field label="IC number" required error={errors.ic} id="f-ic">
                    {(id) => (
                      <Input
                        id={id}
                        inputMode="numeric"
                        value={f.ic}
                        onChange={(e) => set("ic", maskIc(e.target.value))}
                        aria-invalid={!!errors.ic}
                        placeholder="900101-12-1234"
                      />
                    )}
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      label="Gender"
                      required
                      error={errors.gender}
                      id="f-gender"
                    >
                      {(id) => (
                        <Select
                          id={id}
                          value={f.gender}
                          onChange={(e) =>
                            set("gender", e.target.value as typeof f.gender)
                          }
                          aria-invalid={!!errors.gender}
                        >
                          <option value="">Select</option>
                          <option>Male</option>
                          <option>Female</option>
                        </Select>
                      )}
                    </Field>
                    <Field
                      label="Date of birth"
                      required
                      error={errors.dob}
                      id="f-dob"
                    >
                      {(id) => (
                        <Input
                          id={id}
                          type="date"
                          value={f.dob}
                          onChange={(e) => set("dob", e.target.value)}
                          aria-invalid={!!errors.dob}
                        />
                      )}
                    </Field>
                  </div>
                </div>
              </div>

              <div>
                {section("Contact information", 2)}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Mobile number"
                    required
                    error={errors.phone}
                    id="f-phone"
                  >
                    {(id) => (
                      <Input
                        id={id}
                        inputMode="tel"
                        value={f.phone}
                        onChange={(e) =>
                          set("phone", maskPhone(e.target.value))
                        }
                        aria-invalid={!!errors.phone}
                        placeholder="013-8825146"
                      />
                    )}
                  </Field>
                  <Field
                    label="Email"
                    required
                    error={errors.email}
                    id="f-email"
                    hint="You'll use this to sign in."
                  >
                    {(id) => (
                      <Input
                        id={id}
                        type="email"
                        value={f.email}
                        onChange={(e) => set("email", e.target.value)}
                        aria-invalid={!!errors.email}
                      />
                    )}
                  </Field>
                  <Field
                    label="Home address"
                    required
                    error={errors.address}
                    id="f-address"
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
                    id="f-district"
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
                  <Field
                    label="Occupation / field of work"
                    required
                    error={errors.occupation}
                    id="f-occupation"
                    hint="YAM will assess and record relevant skills during application review."
                  >
                    {(id) => (
                      <Input
                        id={id}
                        value={f.occupation}
                        onChange={(e) => set("occupation", e.target.value)}
                        aria-invalid={!!errors.occupation}
                        placeholder="e.g. electrician, teacher, healthcare worker"
                      />
                    )}
                  </Field>
                  <Field
                    label="Emergency contact name"
                    required
                    error={errors.eName}
                    id="f-eName"
                  >
                    {(id) => (
                      <Input
                        id={id}
                        value={f.eName}
                        onChange={(e) => set("eName", e.target.value)}
                        aria-invalid={!!errors.eName}
                      />
                    )}
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Relationship">
                      {(id) => (
                        <Input
                          id={id}
                          value={f.eRelation}
                          onChange={(e) => set("eRelation", e.target.value)}
                          placeholder="e.g. Parent"
                        />
                      )}
                    </Field>
                    <Field
                      label="Their phone"
                      required
                      error={errors.ePhone}
                      id="f-ePhone"
                    >
                      {(id) => (
                        <Input
                          id={id}
                          inputMode="tel"
                          value={f.ePhone}
                          onChange={(e) =>
                            set("ePhone", maskPhone(e.target.value))
                          }
                          aria-invalid={!!errors.ePhone}
                        />
                      )}
                    </Field>
                  </div>
                </div>
              </div>

              <div>
                {section("Initial skills (optional)", 3)}
                <p className="mb-4 text-sm text-ink-soft">
                  Select skills you have. YAM will review them with your work
                  background and assign verified skills during application
                  review.
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {SKILLS.map((skill, index) => (
                    <Checkbox
                      key={skill}
                      id={`f-self-skill-${index}`}
                      checked={f.selfReportedSkills.includes(skill)}
                      onChange={(e) =>
                        set(
                          "selfReportedSkills",
                          e.target.checked
                            ? [...f.selfReportedSkills, skill]
                            : f.selfReportedSkills.filter((item) => item !== skill),
                        )
                      }
                      label={skill}
                      className="rounded-[10px] border border-line bg-surface-2/30 p-3"
                    />
                  ))}
                </div>
              </div>

              <div>
                {section("Availability (optional)", 4)}
                <AvailabilityEditor
                  id="f-availability"
                  value={f.availability}
                  onChange={(v) => set("availability", v)}
                />
              </div>

              <div>
                {section("Account", 5)}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Password"
                    required
                    error={errors.password}
                    id="f-password"
                    hint="At least 8 characters."
                  >
                    {(id) => (
                      <Input
                        id={id}
                        type="password"
                        autoComplete="new-password"
                        value={f.password}
                        onChange={(e) => set("password", e.target.value)}
                        aria-invalid={!!errors.password}
                      />
                    )}
                  </Field>
                  <Field
                    label="Confirm password"
                    required
                    error={errors.confirm}
                    id="f-confirm"
                  >
                    {(id) => (
                      <Input
                        id={id}
                        type="password"
                        autoComplete="new-password"
                        value={f.confirm}
                        onChange={(e) => set("confirm", e.target.value)}
                        aria-invalid={!!errors.confirm}
                      />
                    )}
                  </Field>
                </div>
              </div>

              <div>
                <Checkbox
                  id="f-consent"
                  checked={f.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  label="I confirm my details are accurate and agree to the YAM volunteer code of conduct."
                />
                {errors.consent && (
                  <p className="mt-1.5 text-xs font-medium text-rust-ink">
                    {errors.consent}
                  </p>
                )}
              </div>
              <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
                <p className="text-sm text-ink-muted">
                  Already registered?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-ink underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
                <Button type="submit" size="lg" arrow disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit application"}
                </Button>
              </div>
            </form>
          )}
        </Sheet>
      </section>
    </>
  )
}

/** Weekly availability: a toggle and a time slot per day. Shared by registration and profile update. */
export function AvailabilityEditor({
  id,
  value,
  onChange,
}: {
  id?: string
  value: Record<Day, string | null>
  onChange: (v: Record<Day, string | null>) => void
}) {
  const { t } = useLanguage()
  return (
    <ul
      id={id}
      tabIndex={-1}
      className="grid gap-2 outline-none sm:grid-cols-2"
    >
      {DAYS.map((d) => {
        const on = !!value[d]
        return (
          <li
            key={d}
            className={cn(
              "flex items-center gap-3 rounded-[12px] border px-3 py-2",
              on ? "border-ink/40 bg-surface-2/50" : "border-line",
            )}
          >
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`${t("Available on")} ${t(d)}`}
              onClick={() => onChange({ ...value, [d]: on ? null : SLOTS[1] })}
              className={cn(
                "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                on ? "bg-primary" : "bg-surface-2 ring-1 ring-line",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 size-5 rounded-full shadow transition-transform",
                  on ? "translate-x-5 bg-on-primary" : "bg-surface",
                )}
              />
            </button>
            <span className="w-9 text-sm font-semibold">{t(d)}</span>
            {on ? (
              <Select
                aria-label={`${t(d)} ${t("time")}`}
                value={value[d]!}
                onChange={(e) => onChange({ ...value, [d]: e.target.value })}
                className="flex-1"
              >
                {Array.from(new Set([value[d]!, ...SLOTS])).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            ) : (
              <span className="flex-1 py-2 text-sm text-ink-muted">
                {t("Not available")}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
