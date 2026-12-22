export type RepeatMode = "off" | "one" | "all";

interface NextSongOptions {
  current: number;
  total: number;
  shuffle: boolean;
  repeat: RepeatMode;
  random?: () => number;
}

/** Index of the song that follows `current`, or null when playback should stop. */
export function getNextSongIndex({
  current,
  total,
  shuffle,
  repeat,
  random = Math.random,
}: NextSongOptions): number | null {
  if (shuffle && total > 1) {
    // Pick among the other songs so shuffle never lands on the current one.
    const offset = 1 + Math.floor(random() * (total - 1));
    return (current + offset) % total;
  }
  if (current < total - 1) return current + 1;
  return repeat === "all" && total > 1 ? 0 : null;
}
