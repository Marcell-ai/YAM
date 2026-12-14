import { useMemo, useState } from "react"
import { Download, FileText, Printer } from "lucide-react"
import {
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
} from "@/components/ui/ui"
import { BarChart, HBars } from "@/components/ui/charts"
import { useStore } from "@/store/store"
import { useToast } from "@/app/providers"
import { downloadCsv, fmtDate } from "@/lib/format"
import { useLanguage } from "@/app/i18n"
import { itemOf } from "./distributionUtils"

export function Reports() {
  const { t } = useLanguage()
  const { state } = useStore()
  const toast = useToast()
  const dates = state.distributions.map((d) => d.date).sort()
  const [from, setFrom] = useState(dates[0] ?? "")
  const [to, setTo] = useState(dates[dates.length - 1] ?? "")
  const [location, setLocation] = useState("")
  const [category, setCategory] = useState("")
  const locations = [
    ...new Set(
      state.distributions
        .filter((d) => d.status === "Completed")
        .map((d) => d.location)
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b))

  const acts = useMemo(
    () =>
      state.distributions
        .filter(
          (d) =>
            (!from || d.date >= from) &&
            (!to || d.date <= to) &&
            (!location || d.location === location) &&
            d.status === "Completed",
        )
        .sort((a, b) => a.date.localeCompare(b.date)),
    [state.distributions, from, to, location],
  )

  // One row per item line, filtered by category.
  const lines = useMemo(
    () =>
      acts.flatMap((d) =>
        d.items
          .map((x) => ({ d, item: itemOf(state, x.itemId), qty: x.qty }))
          .filter((r) => r.item && (!category || r.item.category === category)),
      ),
    [acts, category, state],
  )
  const included = Array.from(new Set(lines.map((l) => l.d)))
  const totalUnits = lines.reduce((s, l) => s + l.qty, 0)
  const people = new Set(included.flatMap((d) => d.beneficiaries)).size
  const recipientReport = included.flatMap((d) =>
    d.beneficiaries
      .map((id) => {
        const beneficiary = state.beneficiaries.find((b) => b.id === id)
        const record = d.recipientRecords?.[id]
        return {
          d,
          beneficiary,
          deliveredOn: record?.deliveredOn ?? "",
          installedOn: record?.installedOn ?? "",
          receiptConfirmed: record?.receiptConfirmed ?? false,
          isSolarActivity: d.items.some(
            (x) => itemOf(state, x.itemId)?.category === "Solar sets",
          ),
        }
      })
      .filter((row) => row.beneficiary),
  )
  const byCategory = state.categories
    .filter((c) => !category || c === category)
    .map((c) => ({
      label: t(c),
      value: lines
        .filter((l) => l.item!.category === c)
        .reduce((s, l) => s + l.qty, 0),
    }))
  const byLocation = [
    ...new Set(included.map((d) => d.location)),
  ].map((place) => ({
    label: place,
    acts: included.filter((d) => d.location === place).length,
    value: lines
      .filter((l) => l.d.location === place)
      .reduce((s, l) => s + l.qty, 0),
  }))
  const byMonth = Object.entries(
    lines.reduce<Record<string, number>>((m, l) => {
      const k = l.d.date.slice(0, 7)
      m[k] = (m[k] ?? 0) + l.qty
      return m
    }, {}),
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => ({
      label: t(fmtDate(k + "-01", { month: "short", year: "2-digit" })),
      value: v,
    }))

  const exportCsv = () => {
    downloadCsv(`yam-sabah-distribution-report-${from}-to-${to}.csv`, [
      [
        "Date",
        "Code",
        "Activity",
        "Location",
        "District",
        "Category",
        "Item",
        "Quantity",
        "Unit",
        "Status",
      ],
      ...lines.map((l) => [
        l.d.date,
        l.d.code,
        l.d.title,
        l.d.location,
        l.d.district,
        l.item!.category,
        l.item!.name,
        l.qty,
        l.item!.unit,
        l.d.status,
      ]),
    ])
    if (recipientReport.length) {
      downloadCsv(`yam-sabah-recipient-delivery-report-${from}-to-${to}.csv`, [
        [
          "Activity date",
          "Code",
          "Activity",
          "Location",
          "Aid delivered",
          "Recipient",
          "District",
          "Delivery date",
          "Installation date",
          "Receipt confirmed",
        ],
        ...recipientReport.map((row) => {
          const items = row.d.items
            .map((x) => {
              const item = itemOf(state, x.itemId)
              return item && (!category || item.category === category)
                ? `${x.qty} ${item.unit} ${item.name}`
                : ""
            })
            .filter(Boolean)
            .join("; ")
          return [
            row.d.date,
            row.d.code,
            row.d.title,
            row.d.location,
            items,
            row.beneficiary!.name,
            row.beneficiary!.district,
            row.deliveredOn,
            row.installedOn,
            row.receiptConfirmed ? "Yes" : "No",
          ]
        }),
      ])
    }
    toast("Report exported", {
      body: `${lines.length} distribution rows${
        recipientReport.length
          ? ` and ${recipientReport.length} recipient delivery rows`
          : ""
      } downloaded as CSV.`,
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Module 2 · Aid Distribution"
        title="Post-Mission Report"
        subtitle="Automatically summarizes aid distributed, delivery/installation dates and recipient receipt confirmations."
        actions={
          <div className="no-print flex gap-2">
            <Button
              variant="secondary"
              onClick={exportCsv}
              disabled={!lines.length}
            >
              <Download className="size-4" /> Export CSV
            </Button>
            <Button onClick={() => window.print()} disabled={!lines.length}>
              <Printer className="size-4" /> Print / PDF
            </Button>
          </div>
        }
      />
      <Card className="no-print mb-4">
        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="From">
            {(id) => (
              <Input
                id={id}
                type="date"
                value={from}
                max={to}
                onChange={(e) => setFrom(e.target.value)}
              />
            )}
          </Field>
          <Field label="To">
            {(id) => (
              <Input
                id={id}
                type="date"
                value={to}
                min={from}
                onChange={(e) => setTo(e.target.value)}
              />
            )}
          </Field>
          <Field label="Location">
            {(id) => (
              <Select
                id={id}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="">All locations</option>
                {locations.map((place) => (
                  <option key={place}>{place}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Category">
            {(id) => (
              <Select
                id={id}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {state.categories.map((c) => (
                  <option key={c} value={c}>
                    {t(c)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </Card>

      {!lines.length ? (
        <Card>
          <EmptyState
            icon={<FileText className="size-6" />}
            title="Nothing in this range"
            body="No completed distributions match this date range and filters."
          />
        </Card>
      ) : (
        <Card className="p-6 md:p-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
                YAM Sabah · Completed distributions
              </p>
              <h2 className="mt-1 text-3xl font-bold">
                {fmtDate(from)} – {fmtDate(to)}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                {location || "All locations"} · {category || "All categories"}
              </p>
            </div>
            <p className="text-sm text-ink-muted">
              Generated{" "}
              {fmtDate(new Date().toISOString(), {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {[
              ["Activities", included.length],
              ["Units distributed", totalUnits.toLocaleString()],
              ["Beneficiaries reached", people],
              [
                "Volunteers involved",
                new Set(included.flatMap((d) => d.volunteers)).size,
              ],
              [
                "Delivery dates recorded",
                recipientReport.filter((row) => row.deliveredOn).length,
              ],
              [
                "Receipts confirmed",
                recipientReport.filter((row) => row.receiptConfirmed).length,
              ],
            ].map(([l, v]) => (
              <div key={l} className="border-l border-line pl-4">
                <p className="font-display text-3xl font-bold">{v}</p>
                <p className="text-sm text-ink-muted">{l}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-4 text-base font-semibold">By category</h3>
              <HBars
                data={byCategory}
                format={(n) => `${n} ${t("units")}`}
              />
            </div>
            <div>
              <h3 className="mb-4 text-base font-semibold">By date</h3>
              <BarChart
                data={byMonth}
                height={170}
                format={(n) => `${n} ${t("units")}`}
              />
            </div>
          </div>

          <div className="mt-10">
            <h3 className="mb-3 text-base font-semibold">By location</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-muted">
                  <th className="py-2 pr-4 font-semibold">Location</th>
                  <th className="py-2 pr-4 text-right font-semibold">
                    Activities
                  </th>
                  <th className="py-2 text-right font-semibold">Units</th>
                </tr>
              </thead>
              <tbody>
                {byLocation.map((r) => (
                  <tr key={r.label} className="border-b border-line/60">
                    <td className="py-2.5 pr-4 font-medium">{r.label}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">
                      {r.acts}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">
                      {r.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {recipientReport.length > 0 && (
            <div className="mt-10">
              <CardHeader
                title="Recipient delivery & receipt confirmation"
                subtitle="One row per recipient. Solar activities include an installation date."
              />
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-ink-muted">
                      <th className="py-2 pr-4 font-semibold">Activity</th>
                      <th className="py-2 pr-4 font-semibold">Recipient</th>
                      <th className="py-2 pr-4 font-semibold">District</th>
                      <th className="py-2 pr-4 font-semibold">Delivery date</th>
                      <th className="py-2 pr-4 font-semibold">
                        Installation date (if applicable)
                      </th>
                      <th className="py-2 text-right font-semibold">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recipientReport.map((row) => (
                      <tr
                        key={`${row.d.id}-${row.beneficiary!.id}`}
                        className="border-b border-line/60"
                      >
                        <td className="py-2.5 pr-4">{row.d.title}</td>
                        <td className="py-2.5 pr-4">{row.beneficiary!.name}</td>
                        <td className="py-2.5 pr-4 text-ink-soft">
                          {row.beneficiary!.district}
                        </td>
                        <td className="py-2.5 pr-4">
                          {row.deliveredOn
                            ? fmtDate(row.deliveredOn)
                            : "Not recorded"}
                        </td>
                        <td className="py-2.5 pr-4">
                          {row.isSolarActivity && row.installedOn
                            ? fmtDate(row.installedOn)
                            : row.isSolarActivity
                              ? "Not recorded"
                              : "—"}
                        </td>
                        <td className="py-2.5 text-right">
                          {row.receiptConfirmed ? "Confirmed" : "Pending"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-10">
            <CardHeader title="Distribution details" />
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs text-ink-muted">
                    <th className="py-2 pr-4 font-semibold">Date</th>
                    <th className="py-2 pr-4 font-semibold">Activity</th>
                    <th className="py-2 pr-4 font-semibold">Location</th>
                    <th className="py-2 pr-4 font-semibold">Category</th>
                    <th className="py-2 pr-4 font-semibold">Item</th>
                    <th className="py-2 text-right font-semibold">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((l, i) => (
                    <tr key={i} className="border-b border-line/60">
                      <td className="py-2.5 pr-4 whitespace-nowrap">
                        {fmtDate(l.d.date)}
                      </td>
                      <td className="py-2.5 pr-4">
                        {l.d.title}{" "}
                        <span className="text-xs text-ink-muted">
                          {l.d.code}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-ink-soft">
                        {l.d.location}, {l.d.district}
                      </td>
                      <td className="py-2.5 pr-4 text-ink-soft">
                        {l.item!.category}
                      </td>
                      <td className="py-2.5 pr-4">{l.item!.name}</td>
                      <td className="py-2.5 text-right tabular-nums">
                        {l.qty} {l.item!.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}
    </>
  )
}
