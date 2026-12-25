import { writeFileSync } from "node:fs";
import { z } from "zod";
import { Dataset } from "../lib/schema";

writeFileSync("data/schema/dataset.schema.json", `${JSON.stringify(z.toJSONSchema(Dataset), null, 2)}\n`);
