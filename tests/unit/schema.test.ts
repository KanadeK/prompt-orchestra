import { describe, expect, it } from "vitest";
import { validate } from "../../src/core/schema";

describe("schemas", () => {
  it("accepts declared object fields", () =>
    expect(
      validate(
        { prompt: "hello" },
        { type: "object", properties: { prompt: { type: "string" } } },
        "input",
      ),
    ).toEqual({ prompt: "hello" }));
  it("reports a useful failure before execution", () =>
    expect(() =>
      validate(
        { prompt: 7 },
        { type: "object", properties: { prompt: { type: "string" } } },
        "input",
      ),
    ).toThrow("schema mismatch"));
});
