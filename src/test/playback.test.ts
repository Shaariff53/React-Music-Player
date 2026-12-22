import { describe, expect, it } from "vitest";
import { getNextSongIndex } from "@/lib/playback";

const base = { total: 4, shuffle: false, repeat: "off" as const };

describe("getNextSongIndex", () => {
  it("advances to the next song", () => {
    expect(getNextSongIndex({ ...base, current: 1 })).toBe(2);
  });

  it("stops after the last song when repeat is off", () => {
    expect(getNextSongIndex({ ...base, current: 3 })).toBeNull();
  });

  it("wraps to the first song when repeating all", () => {
    expect(getNextSongIndex({ ...base, current: 3, repeat: "all" })).toBe(0);
  });

  it("never shuffles to the current song", () => {
    for (const value of [0, 0.34, 0.67, 0.999]) {
      expect(getNextSongIndex({ ...base, current: 2, shuffle: true, random: () => value })).not.toBe(2);
    }
  });
});
