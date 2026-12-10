"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

const TRACKS = [
  {
    title: "Mr Loverman",
    artist: "Ricky Montgomery",
    src: "/audio/mr-loverman.mp3",
  },
  {
    title: "December",
    artist: "Neck Deep",
    src: "/audio/december.m4a",
  },
] as const;

const DEFAULT_VOLUME = 0.45;

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const userPausedRef = useRef(false);
  const awaitingGestureRef = useRef(false);
  const shouldPlayOnTrackChangeRef = useRef(false);
  const mountedRef = useRef(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [minimized, setMinimized] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const track = TRACKS[trackIndex];

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;
    try {
      await audio.play();
      awaitingGestureRef.current = false;
      setNeedsGesture(false);
      setLoadError(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const stepTrack = useCallback((delta: number) => {
    userPausedRef.current = false;
    shouldPlayOnTrackChangeRef.current = true;
    setLoadError(false);
    setTrackIndex((current) => (current + delta + TRACKS.length) % TRACKS.length);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = DEFAULT_VOLUME;

    const onPlay = () => {
      setIsPlaying(true);
      setNeedsGesture(false);
      awaitingGestureRef.current = false;
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      shouldPlayOnTrackChangeRef.current = true;
      setTrackIndex((current) => (current + 1) % TRACKS.length);
    };
    const onError = () => {
      setIsPlaying(false);
      setLoadError(true);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    let active = true;
    const detachGestureListeners = () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };

    const onFirstGesture = (event: Event) => {
      if (!active || userPausedRef.current || !awaitingGestureRef.current) {
        detachGestureListeners();
        return;
      }
      const target = event.target as Node | null;
      if (target && rootRef.current?.contains(target)) return;
      void startPlayback().then((ok) => {
        if (ok) detachGestureListeners();
      });
    };

    void audio
      .play()
      .then(() => {
        if (!active) return;
        awaitingGestureRef.current = false;
        setNeedsGesture(false);
      })
      .catch(() => {
        if (!active || userPausedRef.current) return;
        awaitingGestureRef.current = true;
        setNeedsGesture(true);
        window.addEventListener("pointerdown", onFirstGesture, { passive: true });
        window.addEventListener("keydown", onFirstGesture);
      });

    return () => {
      active = false;
      detachGestureListeners();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [startPlayback]);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    if (shouldPlayOnTrackChangeRef.current) {
      shouldPlayOnTrackChangeRef.current = false;
      void startPlayback();
    }
  }, [trackIndex, startPlayback]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      userPausedRef.current = true;
      awaitingGestureRef.current = false;
      setNeedsGesture(false);
      audio.pause();
    } else {
      userPausedRef.current = false;
      void startPlayback();
    }
  }, [startPlayback]);

  useEffect(() => {
    const onToggleEvent = () => togglePlay();
    const onNextEvent = () => stepTrack(1);
    window.addEventListener("portfolio:music-toggle", onToggleEvent);
    window.addEventListener("portfolio:music-next", onNextEvent);
    return () => {
      window.removeEventListener("portfolio:music-toggle", onToggleEvent);
      window.removeEventListener("portfolio:music-next", onNextEvent);
    };
  }, [togglePlay, stepTrack]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: "levian.dev",
      artwork: [
        { src: "/sasuke-thumb.png", sizes: "512x512", type: "image/png" },
      ],
    });
    navigator.mediaSession.setActionHandler("play", () => {
      userPausedRef.current = false;
      void startPlayback();
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      userPausedRef.current = true;
      audioRef.current?.pause();
    });
    navigator.mediaSession.setActionHandler("previoustrack", () => stepTrack(-1));
    navigator.mediaSession.setActionHandler("nexttrack", () => stepTrack(1));
    return () => {
      navigator.mediaSession.setActionHandler("play", null);
      navigator.mediaSession.setActionHandler("pause", null);
      navigator.mediaSession.setActionHandler("previoustrack", null);
      navigator.mediaSession.setActionHandler("nexttrack", null);
    };
  }, [track, startPlayback, stepTrack]);

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !muted;
    audio.muted = nextMuted;
    setMuted(nextMuted);
  };

  const onVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(event.target.value);
    const audio = audioRef.current;
    setVolume(next);
    if (audio) {
      audio.volume = next;
      if (next === 0) {
        audio.muted = true;
        setMuted(true);
      } else if (muted) {
        audio.muted = false;
        setMuted(false);
      }
    }
  };

  const statusText = loadError
    ? "AUDIO ERROR"
    : isPlaying
      ? muted || volume === 0
        ? "MUTED"
        : "PLAYING"
      : needsGesture
        ? "TAP TO PLAY"
        : "PAUSED";

  return (
    <aside
      ref={rootRef}
      className={`music-player${isPlaying ? " is-playing" : ""}${muted || volume === 0 ? " is-muted" : ""}${minimized ? " is-minimized" : ""}`}
      aria-label={`Background music player: ${track.title} by ${track.artist}`}
    >
      <audio ref={audioRef} src={track.src} preload="auto" />

      {minimized ? (
        <button
          type="button"
          className="music-mini-toggle"
          onClick={() => setMinimized(false)}
          title={`Show music player (${track.title} — ${track.artist})`}
          aria-label={`Expand music player: ${track.title} (${statusText.toLowerCase()})`}
        >
          {isPlaying && !muted && volume > 0 ? (
            <span className="music-eq" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          ) : (
            <Icon name="music" />
          )}
        </button>
      ) : (
        <>
          <div className="music-transport">
            <button
              type="button"
              className="music-skip-btn music-prev-btn"
              onClick={() => stepTrack(-1)}
              title="Previous track"
              aria-label="Previous track"
            >
              <Icon name="skipPrev" />
            </button>
            <button
              type="button"
              className="music-play-btn"
              onClick={togglePlay}
              aria-pressed={isPlaying}
              title={isPlaying ? "Pause" : "Play"}
              aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
            >
              <Icon name={isPlaying ? "pause" : "play"} />
            </button>
            <button
              type="button"
              className="music-skip-btn music-next-btn"
              onClick={() => stepTrack(1)}
              title="Next track"
              aria-label="Next track"
            >
              <Icon name="skipNext" />
            </button>
          </div>

          <div className="music-meta">
            <div className="music-status-row">
              <span className="music-eq" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="music-status">
                {statusText} · {trackIndex + 1}/{TRACKS.length}
              </span>
            </div>
            <p className="music-track" title={`${track.title} — ${track.artist}`}>
              <strong>{track.title}</strong>
              <span aria-hidden="true"> · </span>
              <span>{track.artist}</span>
            </p>
          </div>

          <div className="music-controls">
            <button
              type="button"
              className="music-icon-btn"
              onClick={toggleMute}
              aria-pressed={muted || volume === 0}
              title={muted || volume === 0 ? "Unmute" : "Mute"}
              aria-label={muted || volume === 0 ? "Unmute music" : "Mute music"}
            >
              <Icon name={muted || volume === 0 ? "volumeMuted" : "volume"} />
            </button>
            <input
              type="range"
              className="music-volume"
              min="0"
              max="1"
              step="0.05"
              value={muted ? 0 : volume}
              onChange={onVolumeChange}
              aria-label="Music volume"
            />
            <button
              type="button"
              className="music-icon-btn music-minimize-btn"
              onClick={() => setMinimized(true)}
              title="Minimize player"
              aria-label="Minimize music player"
            >
              <Icon name="chevronDown" />
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
