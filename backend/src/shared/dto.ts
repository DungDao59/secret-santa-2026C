// The one project-wide serialization rule: snake_case → camelCase, `*_at` epoch-ms → ISO string,
// and drop any column a module marks internal.
export function serialize(row: Record<string, unknown>, internal: string[] = []) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (internal.includes(key)) continue;
    const camel = key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
    out[camel] = key.endsWith("_at") && typeof value === "number" ? new Date(value).toISOString() : value;
  }
  return out;
}
