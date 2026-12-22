import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MusicPlayer from "@/components/music/MusicPlayer";
import { songs } from "@/data/songs";

const currentTitle = () => screen.getByRole("heading", { level: 2, name: (name) => name !== "Playlist" }).textContent;

describe("MusicPlayer", () => {
  let play: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    play = vi.fn().mockResolvedValue(undefined);
    window.HTMLMediaElement.prototype.play = play;
    window.HTMLMediaElement.prototype.pause = vi.fn();
  });

  it("toggles between play and pause", () => {
    render(<MusicPlayer />);
    fireEvent.click(screen.getByLabelText("Play"));
    expect(play).toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText("Pause"));
    expect(screen.getByLabelText("Play")).toBeInTheDocument();
  });

  it("returns to the paused state when the browser blocks playback", async () => {
    play.mockRejectedValue(new Error("blocked"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<MusicPlayer />);
    fireEvent.click(screen.getByLabelText("Play"));
    await waitFor(() => expect(screen.getByLabelText("Play")).toBeInTheDocument());
  });

  it("plays the current song when it is selected again", () => {
    render(<MusicPlayer />);
    fireEvent.click(screen.getByLabelText(`Play ${songs[0].title} by ${songs[0].artist}`));
    expect(play).toHaveBeenCalled();
  });

  it("moves through the playlist and wraps from the last song", () => {
    render(<MusicPlayer />);
    fireEvent.click(screen.getByLabelText("Next song"));
    expect(currentTitle()).toBe(songs[1].title);

    const last = songs[songs.length - 1];
    fireEvent.click(screen.getByLabelText(`Play ${last.title} by ${last.artist}`));
    expect(currentTitle()).toBe(last.title);
    fireEvent.click(screen.getByLabelText("Next song"));
    expect(currentTitle()).toBe(songs[0].title);
  });
});
