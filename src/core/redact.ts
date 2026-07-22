const sensitive =
  /(?:sk-[a-zA-Z0-9_-]{8,}|bearer\s+[a-zA-Z0-9._-]+|api[_-]?key[=:]\s*[^\s,}]+)/gi;
export const redact = (value: string): string =>
  value.replace(sensitive, "[REDACTED]");
