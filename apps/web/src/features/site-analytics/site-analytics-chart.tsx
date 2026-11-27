import { useState } from "react"
import { useReducedMotion } from "motion/react"
import { CartesianGrid, Line, LineChart, XAxis } from "recharts"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@workspace/ui/components/chart"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import type { SiteVisitSummary } from "./site-analytics"

const numberFormat = new Intl.NumberFormat("es-MX")
const shortDateFormat = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})
const fullDateFormat = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

type MetricKey = "views" | "visitors" | "interactions"

const metrics = [
  {
    key: "views",
    tab: "Vistas",
    heading: "Vistas por día",
    seriesLabel: "Vistas",
    emptyLabel: "Todavía no hay vistas registradas en este periodo.",
  },
  {
    key: "visitors",
    tab: "Visitantes",
    heading: "Visitantes por día",
    seriesLabel: "Visitantes",
    emptyLabel: "Todavía no hay visitantes registrados en este periodo.",
  },
  {
    key: "interactions",
    tab: "Interacciones",
    heading: "Interacciones por día",
    seriesLabel: "Interacciones",
    emptyLabel: "Todavía no hay interacciones registradas en este periodo.",
  },
] as const satisfies readonly {
  key: MetricKey
  tab: string
  heading: string
  seriesLabel: string
  emptyLabel: string
}[]

function isMetricKey(value: unknown): value is MetricKey {
  return value === "views" || value === "visitors" || value === "interactions"
}

function formatDay(day: string, full = false) {
  const date = new Date(`${day}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return day
  return (full ? fullDateFormat : shortDateFormat).format(date)
}

function MetricLinePanel({
  metric,
  summary,
  pending,
  error,
}: {
  metric: (typeof metrics)[number]
  summary: SiteVisitSummary | null
  pending: boolean
  error: boolean
}) {
  const reducedMotion = useReducedMotion()
  const chartData = (summary?.trend ?? []).map((entry) => ({
    day: entry.day,
    value: entry[metric.key],
  }))
  const hasActivity = chartData.some((entry) => entry.value > 0)
  const chartConfig = {
    value: {
      color: "var(--color-brand)",
      label: metric.seriesLabel,
    },
  } satisfies ChartConfig

  if (!summary && pending) {
    return (
      <Skeleton
        aria-hidden="true"
        className="site-analytics-trend-skeleton"
      />
    )
  }

  if (!hasActivity) {
    return (
      <p className="site-analytics-chart-empty" role="status">
        {error ? "No se pudieron mostrar los datos." : metric.emptyLabel}
      </p>
    )
  }

  return (
    <figure className="site-analytics-trend">
      <ChartContainer
        className="site-analytics-trend-canvas"
        config={chartConfig}
      >
        <LineChart
          accessibilityLayer
          data={chartData}
          margin={{ top: 12, right: 12, bottom: 0, left: 12 }}
        >
          <CartesianGrid stroke="var(--color-hairline)" vertical={false} />
          <XAxis
            axisLine={false}
            dataKey="day"
            minTickGap={28}
            tickFormatter={(value: string) => formatDay(value)}
            tickLine={false}
            tickMargin={8}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                className="site-analytics-trend-tooltip"
                indicator="dot"
                labelFormatter={(value) => formatDay(String(value), true)}
              />
            }
            cursor={false}
          />
          <Line
            activeDot={{
              r: 5,
              fill: "var(--color-value)",
              stroke: "var(--color-canvas)",
              strokeWidth: 2,
            }}
            animationDuration={320}
            animationEasing="ease-out"
            dataKey="value"
            dot={chartData.length === 1}
            isAnimationActive={!reducedMotion}
            stroke="var(--color-value)"
            strokeWidth={2}
            type="natural"
          />
        </LineChart>
      </ChartContainer>

      <figcaption className="sr-only">
        {metric.heading} desde {formatDay(chartData[0].day, true)} hasta{" "}
        {formatDay(chartData[chartData.length - 1].day, true)}.
      </figcaption>
      <div className="sr-only">
        <table>
          <caption>Datos de {metric.heading.toLowerCase()}</caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">{metric.seriesLabel}</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((entry) => (
              <tr key={entry.day}>
                <th scope="row">{formatDay(entry.day, true)}</th>
                <td>{numberFormat.format(entry.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

export function SiteAnalyticsChart({
  summary,
  pending,
  error,
}: {
  summary: SiteVisitSummary | null
  pending: boolean
  error: boolean
}) {
  const [activeMetric, setActiveMetric] = useState<MetricKey>("views")
  const currentMetric =
    metrics.find((item) => item.key === activeMetric) ?? metrics[0]

  return (
    <section
      aria-labelledby="site-analytics-chart-title"
      className="site-analytics-chart"
    >
      <Tabs
        onValueChange={(value) => {
          if (isMetricKey(value)) setActiveMetric(value)
        }}
        value={activeMetric}
      >
        <div className="site-analytics-chart-header">
          <h2 id="site-analytics-chart-title">{currentMetric.heading}</h2>
          <TabsList aria-label="Métrica del gráfico">
            {metrics.map((metric) => (
              <TabsTrigger key={metric.key} value={metric.key}>
                {metric.tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {metrics.map((metric) => (
          <TabsContent key={metric.key} value={metric.key}>
            <MetricLinePanel
              error={error}
              metric={metric}
              pending={pending}
              summary={summary}
            />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
