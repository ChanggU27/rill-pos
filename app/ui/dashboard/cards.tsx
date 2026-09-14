import {
  BanknotesIcon,
  ArrowPathIcon,
  TruckIcon,
  CreditCardIcon,
} from "@heroicons/react/24/outline";
import type { PosMetrics } from "@/lib/definitions";

export default function MetricsRow({ metrics }: { metrics: PosMetrics }) {
  const totalRefills = metrics.totalRoundRefills + metrics.totalSlimRefills;
}
