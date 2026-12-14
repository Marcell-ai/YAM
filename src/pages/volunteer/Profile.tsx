import { useState } from "react"
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Select,
  StatusBadge,
  Textarea,
} from "@/components/ui/ui"
import { useMe, useStore } from "@/store/store"
import { useRole, useToast } from "@/app/providers"
import { DISTRICTS } from "@/data/seed"
import { PHONE_RE, fmtDate, hideIc, maskPhone } from "@/lib/format"
import { AvailabilityEditor } from "@/pages/public/VolunteerSignup"
import { greeting } from "@/pages/admin/Dashboard"

export function Profile() {
  const { actions } = useStore()
  const { volunteerId } = useRole()
  const me = useMe(volunteerId ?? undefined)
  const toast = useToast()
  const pick = () => ({
    phone: me.phone,
    email: me.email,
    address: me.address,
    district: me.district,
    occupation: me.occupation,
    availability: me.availability,
    emergency: me.emergency,
  })
  const [f, setF] = useState(pick)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const dirty = JSON.stringify(f) !== JSON.stringify(pick())

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (!PHONE_RE.test(f.phone)) er.phone = "Use a format like 013-8825146."
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email."
    if (f.address.trim().length < 6) er.address = "Enter your address."
    if (f.occupation.trim().length < 2)
      er.occupation = "Enter your occupation or field of work."
    if (!PHONE_RE.test(f.emergency.phone))
      er.ephone = "Use a format like 019-8123304."
    setErrors(er)
    if (Object.keys(er).length)
      return document.getElementById(`p-${Object.keys(er)[0]}`)?.focus()
    actions.updateVolunteer(me.id, f)
    toast("Profile updated")
  }

  return (
    <>
      <PageHeader
        eyebrow="Sukarelawan"
        title={`${greeting()}, ${me.name.split(" ")[0]}`}
        subtitle="Keep your contact details, skills and availability up to date so the administrator can review your activity applications."
      />
      <form
        onSubmit={save}
        noValidate
        className="grid gap-4 lg:grid-cols-[320px_1fr]"
      >
        <Card className="h-fit p-6 text-center">
          <Avatar name={me.name} size="xl" className="mx-auto" />
          <h2 className="mt-4 text-2xl font-bold">{me.name}</h2>
          <p className="text-sm text-ink-muted">IC {hideIc(me.ic)}</p>
          <div className="mt-3 flex justify-center gap-2">
            <StatusBadge status={me.status} />
            <StatusBadge status={me.activity} />
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5 text-left text-sm">
            <div>
              <dt className="text-xs text-ink-muted">Gender</dt>
              <dd className="font-medium">{me.gender}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Date of birth</dt>
              <dd className="font-medium">{fmtDate(me.dob)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-ink-muted">Registered</dt>
              <dd className="font-medium">{fmtDate(me.appliedAt)}</dd>
            </div>
          </dl>
          <p className="mt-5 text-xs text-ink-muted">
            Name, IC, gender and date of birth can only be changed by an
            administrator.
          </p>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader title="Contact information" />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Mobile" error={errors.phone} id="p-phone">
                {(id) => (
                  <Input
                    id={id}
                    value={f.phone}
                    onChange={(e) =>
                      setF({ ...f, phone: maskPhone(e.target.value) })
                    }
                    aria-invalid={!!errors.phone}
                  />
                )}
              </Field>
              <Field label="Email" error={errors.email} id="p-email">
                {(id) => (
                  <Input
                    id={id}
                    type="email"
                    value={f.email}
                    onChange={(e) => setF({ ...f, email: e.target.value })}
                    aria-invalid={!!errors.email}
                  />
                )}
              </Field>
              <Field label="Address" error={errors.address} id="p-address">
                {(id) => (
                  <Textarea
                    id={id}
                    rows={2}
                    value={f.address}
                    onChange={(e) => setF({ ...f, address: e.target.value })}
                    aria-invalid={!!errors.address}
                  />
                )}
              </Field>
              <Field label="District">
                {(id) => (
                  <Select
                    id={id}
                    value={f.district}
                    onChange={(e) => setF({ ...f, district: e.target.value })}
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field
                label="Occupation / field of work"
                error={errors.occupation}
                id="p-occupation"
              >
                {(id) => (
                  <Input
                    id={id}
                    value={f.occupation}
                    onChange={(e) => setF({ ...f, occupation: e.target.value })}
                    aria-invalid={!!errors.occupation}
                  />
                )}
              </Field>
            </div>
          </Card>
          <Card>
            <CardHeader
              title="Skills assessed by YAM"
              subtitle="Skills are reviewed by the administrator based on your work background and observations."
            />
            <div className="flex flex-wrap gap-2 p-5">
              {me.skills.length ? (
                me.skills.map((skill) => (
                  <Badge key={skill} tone="neutral">
                    {skill}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-ink-muted">
                  Your skills have not been assessed yet.
                </p>
              )}
            </div>
          </Card>
          <Card>
            <CardHeader
              title="Availability"
              subtitle="The administrator sees this when reviewing your activity applications."
            />
            <div className="p-5">
              <AvailabilityEditor
                id="p-availability"
                value={f.availability}
                onChange={(availability) => setF({ ...f, availability })}
              />
              {errors.availability && (
                <p className="mt-1.5 text-xs font-medium text-rust-ink">
                  {errors.availability}
                </p>
              )}
            </div>
          </Card>
          <Card>
            <CardHeader title="Emergency contact" />
            <div className="grid gap-4 p-5 sm:grid-cols-3">
              <Field label="Name">
                {(id) => (
                  <Input
                    id={id}
                    value={f.emergency.name}
                    onChange={(e) =>
                      setF({
                        ...f,
                        emergency: { ...f.emergency, name: e.target.value },
                      })
                    }
                  />
                )}
              </Field>
              <Field label="Relationship">
                {(id) => (
                  <Input
                    id={id}
                    value={f.emergency.relation}
                    onChange={(e) =>
                      setF({
                        ...f,
                        emergency: { ...f.emergency, relation: e.target.value },
                      })
                    }
                  />
                )}
              </Field>
              <Field label="Phone" error={errors.ephone} id="p-ephone">
                {(id) => (
                  <Input
                    id={id}
                    value={f.emergency.phone}
                    onChange={(e) =>
                      setF({
                        ...f,
                        emergency: {
                          ...f.emergency,
                          phone: maskPhone(e.target.value),
                        },
                      })
                    }
                    aria-invalid={!!errors.ephone}
                  />
                )}
              </Field>
            </div>
          </Card>
          <div className="flex items-center justify-end gap-2">
            {dirty && <Badge tone="warning">Unsaved changes</Badge>}
            <Button
              type="button"
              variant="ghost"
              disabled={!dirty}
              onClick={() => setF(pick())}
            >
              Discard
            </Button>
            <Button type="submit" disabled={!dirty}>
              Save profile
            </Button>
          </div>
        </div>
      </form>
    </>
  )
}
