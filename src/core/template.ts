import type { Json } from "./types";

function resolvePath(
  variables: Record<string, Json>,
  path: string,
): Json | undefined {
  return path
    .split(".")
    .reduce<
      Json | undefined
    >((current, part) => (current && typeof current === "object" && !Array.isArray(current) ? current[part] : undefined), variables as Json);
}

export function interpolate(
  template: string,
  variables: Record<string, Json>,
): string {
  return template.replace(/{{\s*([\w.-]+)\s*}}/g, (_match, path: string) => {
    const value = resolvePath(variables, path);
    if (value === undefined) throw new Error(`Missing variable: ${path}`);
    return typeof value === "string" ? value : JSON.stringify(value);
  });
}

export function conditionMatches(
  condition: string | undefined,
  variables: Record<string, Json>,
): boolean {
  if (!condition) return true;
  const matched = condition.match(/^([\w.-]+)\s*(==|!=)\s*(.+)$/);
  if (!matched) throw new Error(`Invalid condition: ${condition}`);
  const actual = resolvePath(variables, matched[1]);
  const expected = matched[3].replace(/^['"]|['"]$/g, "");
  return matched[2] === "=="
    ? String(actual) === expected
    : String(actual) !== expected;
}
