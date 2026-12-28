"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Volume2, VolumeX } from "lucide-react";

export interface BackgroundMusicHandle {
  /** Start playing the background song (respects user's mute choice). */
  start: () => void;
}

const BackgroundMusic = forwardRef<BackgroundMusicHandle>(
  function BackgroundMusic(_props, ref) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const isMutedRef = useRef(false);
    const unlockListenerRef = useRef<(() => void) | null>(null);

    const clearUnlockListener = useCallback(() => {
      if (unlockListenerRef.current) {
        window.removeEventListener("pointerdown", unlockListenerRef.current);
        unlockListenerRef.current = null;
      }
    }, []);

    const attemptPlay = useCallback(() => {
      const audio = audioRef.current;
      if (!audio || isMutedRef.current) return;

      audio.muted = false;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          clearUnlockListener();
        })
        .catch(() => {
          setIsPlaying(false);
          // Retry on next user interaction if browser blocked autoplay
          if (!unlockListenerRef.current) {
            const onFirstGesture = () => {
              clearUnlockListener();
              if (!isMutedRef.current) {
                attemptPlay();
              }
            };
            unlockListenerRef.current = onFirstGesture;
            window.addEventListener("pointerdown", onFirstGesture, {
              once: true,
              passive: true,
            });
          }
        });
    }, [clearUnlockListener]);

    useImperativeHandle(
      ref,
      () => ({
        start: () => {
          attemptPlay();
        },
      }),
      [attemptPlay]
    );

    useEffect(() => {
      const audio = audioRef.current;
      if (!audio) return;

      const onPlay = () => setIsPlaying(true);
      const onPause = () => setIsPlaying(false);
      audio.addEventListener("play", onPlay);
      audio.addEventListener("pause", onPause);

      return () => {
        audio.removeEventListener("play", onPlay);
        audio.removeEventListener("pause", onPause);
        clearUnlockListener();
        audio.pause();
      };
    }, [clearUnlockListener]);

    const handleToggle = () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (isMuted || !isPlaying) {
        isMutedRef.current = false;
        setIsMuted(false);
        attemptPlay();
      } else {
        isMutedRef.current = true;
        setIsMuted(true);
        clearUnlockListener();
        audio.muted = true;
      }
    };

    const showMutedIcon = isMuted || !isPlaying;

    return (
      <>
        <audio
          ref={audioRef}
          src="/audio/kundan-song.mp3"
          loop
          preload="auto"
        />
        <button
          type="button"
          onClick={handleToggle}
          aria-label={showMutedIcon ? "Unmute background music" : "Mute background music"}
          aria-pressed={!showMutedIcon}
          title={showMutedIcon ? "Unmute music" : "Mute music"}
          style={{
            position: "fixed",
            top: "16px",
            right: "16px",
            zIndex: 60,
            width: "42px",
            height: "42px",
            borderRadius: "9999px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(248, 231, 214, 0.92)",
            color: "#5c1e1d",
            border: "1px solid #c59a62",
            boxShadow: "0 6px 18px rgba(92, 50, 28, 0.18)",
            backdropFilter: "blur(6px)",
            cursor: "pointer",
            padding: 0,
          }}
        >
          {showMutedIcon ? (
            <VolumeX className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Volume2 className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </>
    );
  }
);

export default BackgroundMusic;
