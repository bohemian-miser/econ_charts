import type { ChartSpec } from "@/lib/chart-spec";
import type { HistorySpec } from "@/lib/history";
import { govWealth } from "./govwealth";
import { misery } from "./misery";
import { wealth } from "./wealth";

/** Bar chart races between countries. */
export const charts: ChartSpec[] = [misery, wealth];
/** One country over time. */
export const histories: HistorySpec[] = [govWealth];

/** One tab per chart, in this order. */
export const tabs: (ChartSpec | HistorySpec)[] = [...charts, ...histories];
