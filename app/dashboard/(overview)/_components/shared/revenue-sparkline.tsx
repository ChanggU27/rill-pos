"use client";

import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import type { DailyRevenueStat } from "@/lib/definitions";
import { formatDateTime } from "@/lib/utils";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface RevenueSparklineProps {
  data: DailyRevenueStat[];
  type: "revenue" | "gallons";
}

export default function RevenueSparkline({
  data,
  type
}: RevenueSparklineProps) {
  const series =
    type === "revenue"
      ? data.map((d) => d.revenue)
      : data.map((d) => d.gallons);

  const color = type === "revenue" ? "#16a34a" : "#0284c7";

  const options: ApexOptions = {
    chart: {
      type: "area",
      sparkline: { enabled: true },
      animations: { enabled: false },
      background: "transparent"
    },
    stroke: {
      curve: "smooth",
      width: 1.5
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.35,
        opacityTo: 0.02,
        stops: [0, 100]
      }
    },
    xaxis: {
      categories: data.map((d) => formatDateTime(d.date).split(",")[0]) // splits off the time/year to just keep "Sep 26"
    },
    colors: [color],
    tooltip: {
      enabled: true,
      followCursor: true,
      fixed: { enabled: false },
      x: { show: false },
      y: {
        formatter: (val: number, opts?: { dataPointIndex: number }) => {
          if (!opts) return `₱${val.toLocaleString()}`;
          // Grab the exact date for this point using the React data array
          const dateStr = formatDateTime(data[opts.dataPointIndex].date).split(
            ","
          )[0];

          // Format the side-by-side string
          if (type === "revenue") {
            return `${dateStr} — ₱${val.toLocaleString()}`;
          }
          return `${dateStr} — ${val.toLocaleString()} gal`;
        },
        title: { formatter: () => "" }
      },
      marker: { show: false }
    },
    grid: { padding: { top: 4, bottom: 0, left: 2, right: 2 } }
  };

  return (
    <div className="flex flex-col items-end gap-1 shrink-0 mr-8 md:mr-0">
      <div className="w-20">
        <Chart
          type="area"
          series={[
            {
              name: type === "revenue" ? "Revenue" : "Gallons",
              data: series
            }
          ]}
          options={options}
          height={48}
          width="100%"
        />
      </div>
    </div>
  );
}
