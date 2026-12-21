export const REVIEW_FIELDS = [
  "locale",
  "sessionId",
  "practiceItemId",
  "idempotencyKey",
  "rating",
  "expectedRevision",
] as const;

export const OPTIONAL_REVIEW_FIELDS = ["durationMs", "shownAt"] as const;

export function readShownAt(data: FormData) {
  const value = data.get("shownAt");
  return typeof value === "string" && /^\d{1,15}$/.test(value) ? Number(value) : undefined;
}

export function readRevision(data: FormData) {
  const value = data.get("expectedRevision");
  return value === "new"
    ? null
    : typeof value === "string" && /^[1-9]\d*$/.test(value)
      ? Number(value)
      : undefined;
}
