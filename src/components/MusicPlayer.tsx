"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

const TRACK = {
  title: "Mr Loverman",
  artist: "Ricky Montgomery",
  src: "/audio/mr-loverman.mp3",
} as const;

const DEFAULT_VOLUME = 0.45;

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const userPausedRef = useRef(false);
  const awaitingGestureRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [minimized, setMinimized] = useState(false);
  const [loadError, setLoadError] = useState(false);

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
    const onError = () => {
      setIsPlaying(false);
      setLoadError(true);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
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
      audio.removeEventListener("error", onError);
    };
  }, [startPlayback]);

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
    window.addEventListener("portfolio:music-toggle", onToggleEvent);
    return () => window.removeEventListener("portfolio:music-toggle", onToggleEvent);
  }, [togglePlay]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: TRACK.title,
      artist: TRACK.artist,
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
    return () => {
      navigator.mediaSession.setActionHandler("play", null);
      navigator.mediaSession.setActionHandler("pause", null);
    };
  }, [startPlayback]);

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
      aria-label={`Background music player: ${TRACK.title} by ${TRACK.artist}`}
    >
      <audio ref={audioRef} src={TRACK.src} loop preload="auto" />

      {minimized ? (
        <button
          type="button"
          className="music-mini-toggle"
          onClick={() => setMinimized(false)}
          title={`Show music player (${TRACK.title})`}
          aria-label={`Expand music player: ${TRACK.title} (${statusText.toLowerCase()})`}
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
          <button
            type="button"
            className="music-play-btn"
            onClick={togglePlay}
            aria-pressed={isPlaying}
            title={isPlaying ? "Pause" : "Play"}
            aria-label={isPlaying ? `Pause ${TRACK.title}` : `Play ${TRACK.title}`}
          >
            <Icon name={isPlaying ? "pause" : "play"} />
          </button>

          <div className="music-meta">
            <div className="music-status-row">
              <span className="music-eq" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="music-status">{statusText}</span>
            </div>
            <p className="music-track" title={`${TRACK.title} — ${TRACK.artist}`}>
              <strong>{TRACK.title}</strong>
              <span aria-hidden="true"> · </span>
              <span>{TRACK.artist}</span>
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
