import { z } from "zod";

/** ISO 3166-1 alpha-3, plus XKX (Kosovo). */
export const CountryCode = z.string().regex(/^[A-Z]{3}$/);

/** One value per entry in `years`. `null` means the source has no figure. */
const Cells = z.array(z.number().nullable());

export const Source = z.object({
  /** Publisher and release, e.g. "IMF World Economic Outlook (October 2026)". */
  name: z.string().min(1),
  /** Series code or table reference in that release. */
  code: z.string().min(1),
  url: z.url().nullable(),
  /** The publisher's own "last updated" date. */
  lastUpdated: z.string().min(1),
  /** When this copy was fetched or uploaded, YYYY-MM-DD. */
  retrieved: z.iso.date(),
  /** Years this source covers, when a dataset mixes sources. */
  years: z.array(z.number().int()).optional(),
});

export const Dataset = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    years: z.array(z.number().int()).min(1),
    /** Series key → country code → one cell per year. */
    series: z.record(z.string(), z.record(CountryCode, Cells)),
    sources: z.array(Source).min(1),
    notes: z.array(z.string()),
    /** Years to label as estimates or projections. */
    projectedYears: z.array(z.number().int()),
  })
  .superRefine((d, ctx) => {
    for (const [key, countries] of Object.entries(d.series))
      for (const [code, cells] of Object.entries(countries))
        if (cells.length !== d.years.length)
          ctx.addIssue({
            code: "custom",
            path: ["series", key, code],
            message: `has ${cells.length} cells for ${d.years.length} years`,
          });
    if (d.years.some((y, i) => i > 0 && y <= d.years[i - 1]))
      ctx.addIssue({ code: "custom", path: ["years"], message: "must ascend" });
  });

export type Dataset = z.infer<typeof Dataset>;
export type Source = z.infer<typeof Source>;
