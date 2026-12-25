import type { ChartSpec } from "@/lib/chart-spec";
import { misery } from "./misery";
import { wealth } from "./wealth";

/** One tab per chart, in this order. */
export const charts: ChartSpec[] = [misery, wealth];
