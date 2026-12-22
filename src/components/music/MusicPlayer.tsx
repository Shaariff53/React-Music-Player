import { useState, useRef, useEffect, useCallback } from "react";
import { songs } from "@/data/songs";
import { getNextSongIndex, type RepeatMode } from "@/lib/playback";
import AlbumArt from "./AlbumArt";
import PlayerControls from "./PlayerControls";
import ProgressBar from "./ProgressBar";
import VolumeControl from "./VolumeControl";
import Playlist from "./Playlist";
import { Disc3 } from "lucide-react";

/**
 * Main Music Player component orchestrating all audio playback functionality.
 *
 * This is the central component that manages:
 * - Audio playback state (play, pause, current time, volume)
 * - Song navigation (previous, next, shuffle, repeat modes)
 * - Playlist management and song selection
 * - Audio element lifecycle and event handling
 *
 * State managed:
 * - isPlaying: Current playback state
 * - currentSongIndex: Index of the currently playing song
 * - currentTime: Current playback position (seconds)
 * - duration: Total song duration (seconds)
 * - volume: Volume level (0-1 range)
 * - shuffle: Whether shuffle mode is enabled
 * - repeat: Current repeat mode (off, one, all)
 * - autoplay: Whether to automatically play next song when current ends
 *
 * The component uses HTML5 Audio API for audio playback and manages
 * all event listeners for audio updates, song changes, and user interactions.
 */
const MusicPlayer = () => {
  // Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [autoplay, setAutoplay] = useState(true);
  const [repeat, setRepeat] = useState<RepeatMode>("all");
  const [shuffle, setShuffle] = useState(false);

  // Audio element reference
  const audioRef = useRef<HTMLAudioElement>(null);

  // Current song data
  const currentSong = songs[currentSongIndex];

  // Check if navigation is possible
  const canGoBack = currentSongIndex > 0;
  const canGoForward =
    getNextSongIndex({ current: currentSongIndex, total: songs.length, shuffle, repeat }) !== null;

  /** Start playback, returning to the paused state if the browser refuses. */
  const startPlayback = useCallback(() => {
    audioRef.current?.play().catch((error) => {
      // AbortError only means a newer source replaced this one.
      if (error?.name === "AbortError") return;
      console.error(error);
      setIsPlaying(false);
    });
  }, []);

  /**
   * Play or pause the current track
   */
  const handlePlayPause = useCallback(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      startPlayback();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, startPlayback]);

  /**
   * Go to previous song
   */
  const handlePrevious = useCallback(() => {
    if (!canGoBack) return;
    setCurrentSongIndex((prev) => prev - 1);
    setCurrentTime(0);
  }, [canGoBack]);

  /**
   * Go to next song
   */
  const handleNext = useCallback(() => {
    const next = getNextSongIndex({ current: currentSongIndex, total: songs.length, shuffle, repeat });
    if (next === null) return;
    setCurrentSongIndex(next);
    setCurrentTime(0);
  }, [currentSongIndex, shuffle, repeat]);

  /**
   * Select a specific song from the playlist
   */
  const handleSongSelect = useCallback((index: number) => {
    setCurrentSongIndex(index);
    setCurrentTime(0);
    setIsPlaying(true);
    // Re-selecting the current song does not change its source, so restart it here.
    if (index === currentSongIndex && audioRef.current) {
      audioRef.current.currentTime = 0;
      startPlayback();
    }
  }, [currentSongIndex, startPlayback]);

  /**
   * Seek to a specific time in the track
   */
  const handleSeek = useCallback((time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  /**
   * Update volume
   */
  const handleVolumeChange = useCallback((newVolume: number) => {
    if (!audioRef.current) return;
    audioRef.current.volume = newVolume;
    setVolume(newVolume);
  }, []);

  /**
   * Cycle through repeat modes: off -> one -> all -> off
   */
  const handleRepeat = useCallback(() => {
    setRepeat((prev) => {
      if (prev === "off") return "one";
      if (prev === "one") return "all";
      return "off";
    });
  }, []);

  /**
   * Toggle shuffle mode
   */
  const handleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  /**
   * Toggle autoplay mode
   */
  const handleAutoplay = useCallback(() => {
    setAutoplay((prev) => !prev);
  }, []);

  // Update audio source when song changes
  useEffect(() => {
    if (!audioRef.current) return;

    audioRef.current.src = currentSong.audioSrc;
    audioRef.current.volume = volume;

    if (isPlaying) {
      startPlayback();
    }
    // Only a song change should reload the source; volume and play state are applied elsewhere.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSongIndex, currentSong.audioSrc]);

  // Handle time updates
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      if (repeat === "one") {
        // Repeat current song
        audio.currentTime = 0;
        startPlayback();
        return;
      }
      const next = autoplay
        ? getNextSongIndex({ current: currentSongIndex, total: songs.length, shuffle, repeat })
        : null;
      if (next === null) {
        setIsPlaying(false);
        return;
      }
      setCurrentSongIndex(next);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentSongIndex, autoplay, repeat, shuffle, startPlayback]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
      {/* Hidden audio element */}
      <audio ref={audioRef} preload="metadata" />

      {/* Header */}
      <header className="text-center mb-8 fade-in">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Disc3 className="w-8 h-8 text-primary animate-pulse" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Music Player
          </h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Your personal audio experience
        </p>
      </header>

      {/* Main content */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Now Playing Section */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 md:p-8 fade-in">
            {/* Album Art */}
            <div className="mb-8">
              <AlbumArt
                cover={currentSong.cover}
                title={currentSong.title}
                isPlaying={isPlaying}
              />
            </div>

            {/* Song Info */}
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-1 truncate">
                {currentSong.title}
              </h2>
              <p className="text-muted-foreground">
                {currentSong.artist}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
              <ProgressBar
                currentTime={currentTime}
                duration={duration}
                onSeek={handleSeek}
              />
            </div>

            {/* Player Controls */}
            <div className="mb-6">
              <PlayerControls
                isPlaying={isPlaying}
                canGoBack={canGoBack}
                canGoForward={canGoForward}
                onPlayPause={handlePlayPause}
                onPrevious={handlePrevious}
                onNext={handleNext}
                onShuffle={handleShuffle}
                onRepeat={handleRepeat}
                repeatMode={repeat}
                isShuffle={shuffle}
              />
            </div>

            {/* Volume Control */}
            <div className="flex justify-center mb-6">
              <VolumeControl
                volume={volume}
                onVolumeChange={handleVolumeChange}
              />
            </div>

            {/* Autoplay Indicator */}
            <div className="flex justify-center items-center gap-2">
              <button
                onClick={handleAutoplay}
                className={`text-sm px-4 py-2 rounded-full transition-all ${
                  autoplay
                    ? "bg-primary/20 text-primary border border-primary/50"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                title={autoplay ? "Autoplay: On" : "Autoplay: Off"}
              >
                {autoplay ? "🔄 Autoplay ON" : "🔄 Autoplay OFF"}
              </button>
            </div>
          </div>
        </div>

        {/* Playlist Section */}
        <div className="lg:col-span-1 fade-in" style={{ animationDelay: "0.1s" }}>
          <Playlist
            songs={songs}
            currentSongIndex={currentSongIndex}
            isPlaying={isPlaying}
            onSongSelect={handleSongSelect}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center mt-8 text-muted-foreground text-sm">
        <p>Built with ❤️ using React & Tailwind CSS</p>
      </footer>
    </div>
  );
};

export default MusicPlayer;
