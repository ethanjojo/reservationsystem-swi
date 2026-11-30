/**
 * Minimal operational log events (C10): one JSON line with time, operation, failure type and observed outcome.
 * Never pass error messages, request bodies, tokens or e-mail addresses: driver/Prisma messages can embed query values.
 */
export function failureType(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  if (typeof code === "string") return code;
  return error instanceof Error ? error.name : "unknown";
}
export function logEvent(sink: (line: string) => void, event: string, fields: Record<string, unknown> = {}) {
  sink(JSON.stringify({ time: new Date().toISOString(), event, ...fields }));
}
