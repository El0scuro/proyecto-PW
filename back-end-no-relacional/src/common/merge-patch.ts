export function mergePatch<T extends object>(
  current: T,
  patch: Partial<T>,
): T {
  const merged = { ...current };
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined && value !== null) {
      Object.assign(merged, { [key]: value });
    }
  }
  return merged;
}
