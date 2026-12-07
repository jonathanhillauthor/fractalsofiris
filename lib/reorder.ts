/**
 * Moves `id` one place up or down in `orderedIds` and returns the new order.
 * Returns null when it can't move (already first / last, or not found).
 */
export function moveInList(orderedIds: string[], id: string, direction: "up" | "down") {
  const index = orderedIds.indexOf(id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= orderedIds.length) return null;
  const next = [...orderedIds];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
