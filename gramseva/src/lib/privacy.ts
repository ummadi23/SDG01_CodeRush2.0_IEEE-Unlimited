export type PrivateComplaint = Record<string, unknown>;

/** The only shape that may be rendered on public maps, heatmaps, and transparency pages. */
export function serializePublicIssue(value: PrivateComplaint) {
  return {
    id: String(value.id), category: String(value.category || 'other'), status: String(value.status || 'submitted'),
    areaLabel: String(value.area_label || 'Nearby ward'), latitude: Number(value.public_latitude), longitude: Number(value.public_longitude),
    timeBand: value.created_at ? new Date(String(value.created_at)).toISOString().slice(0, 10) : undefined,
  };
}

/** Staff navigation can retain precise coordinates, but direct resident PII is removed at the data boundary. */
export function redactForStaff(value: PrivateComplaint) {
  const safe = { ...value } as Record<string, unknown>;
  for (const key of ['resident_name', 'resident_email', 'resident_phone', 'full_name', 'phone', 'email']) delete safe[key];
  return safe;
}
