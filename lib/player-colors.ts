const palette = [
  "#FF8BA7",
  "#6DD3CE",
  "#F4B942",
  "#7F95D1",
  "#73D2DE",
  "#95D67B",
  "#FF9F68",
  "#C79BFF"
];

export function getAvatarColor(seed: string): string {
  const total = seed.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[total % palette.length];
}
