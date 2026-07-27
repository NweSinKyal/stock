export function getCategoryColor(index, total) {
  const hue = (index * 360) / total;
  return `hsl(${hue}, 70%, 55%)`;
}
