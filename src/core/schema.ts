import { z } from "zod";
import type { Json, Schema } from "./types";

export function toZod(schema: Schema): z.ZodTypeAny {
  let result: z.ZodTypeAny;
  if (schema.type === "string") result = z.string();
  else if (schema.type === "number") result = z.number();
  else if (schema.type === "boolean") result = z.boolean();
  else if (schema.type === "array")
    result = z.array(schema.items ? toZod(schema.items) : z.unknown());
  else
    result = z
      .object(
        Object.fromEntries(
          Object.entries(schema.properties ?? {}).map(([key, child]) => [
            key,
            child.required === false ? toZod(child).optional() : toZod(child),
          ]),
        ),
      )
      .passthrough();
  return result;
}

export function validate(value: unknown, schema: Schema, label: string): Json {
  const parsed = toZod(schema).safeParse(value);
  if (!parsed.success)
    throw new Error(
      `${label} schema mismatch: ${parsed.error.issues.map((issue) => `${issue.path.join(".") || "value"} ${issue.message}`).join("; ")}`,
    );
  return parsed.data as Json;
}
