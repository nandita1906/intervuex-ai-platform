/**
 * useVAD — Voice Activity Detection via Web Audio API.
 *
 * Continuously monitors microphone RMS amplitude.
 * Fires onSpeechStart when user begins speaking,
 * fires onSpeechEnd (with transcript) after a configurable silence gap.
 */

import { useRef, useCallback, useEffect, useState } from 'react';

export interface VADOptions {
  /** RMS threshold 0-1 above which we consider speech (default 0.012) */
  threshold?: number;
  /** Milliseconds of silence before declaring speech ended (default 900) */
  silenceMs?: number;
  /** Frames per second for analysis (default 30) */
  fps?: number;
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
  /** Called each frame with current RMS volume (0-1) */
  onVolumeChange?: (volume: number) => void;
}

export interface UseVADReturn {
  isActive: boolean;
  isSpeaking: boolean;
  volume: number;
  start: (stream: MediaStream) => void;
  stop: () => void;
}

export function useVAD(options: VADOptions = {}): UseVADReturn {
  const {
    threshold = 0.012,
    silenceMs = 900,
    fps = 30,
    onSpeechStart,
    onSpeechEnd,
    onVolumeChange,
  } = options;

  const [isActive, setIsActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [volume, setVolume] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSpeakingRef = useRef(false);
  const isActiveRef = useRef(false);

  // Keep refs in sync with callbacks to avoid stale closures
  const onSpeechStartRef = useRef(onSpeechStart);
  const onSpeechEndRef = useRef(onSpeechEnd);
  const onVolumeChangeRef = useRef(onVolumeChange);
  useEffect(() => { onSpeechStartRef.current = onSpeechStart; }, [onSpeechStart]);
  useEffect(() => { onSpeechEndRef.current = onSpeechEnd; }, [onSpeechEnd]);
  useEffect(() => { onVolumeChangeRef.current = onVolumeChange; }, [onVolumeChange]);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    isActiveRef.current = false;
    setIsActive(false);
    setIsSpeaking(false);
    isSpeakingRef.current = false;
    setVolume(0);
    clearSilenceTimer();

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    sourceRef.current?.disconnect();
    analyserRef.current?.disconnect();
    if (audioCtxRef.current?.state !== 'closed') {
      audioCtxRef.current?.close();
    }
    audioCtxRef.current = null;
    analyserRef.current = null;
    sourceRef.current = null;
  }, [clearSilenceTimer]);

  const start = useCallback(
    (stream: MediaStream) => {
      stop(); // Clean up any previous session

      const audioCtx = new AudioContext();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.3;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;
      sourceRef.current = source;

      isActiveRef.current = true;
      setIsActive(true);

      const dataArray = new Float32Array(analyser.fftSize);
      const interval = 1000 / fps;
      let lastTime = 0;

      const analyze = (time: number) => {
        if (!isActiveRef.current) return;

        if (time - lastTime >= interval) {
          lastTime = time;
          analyser.getFloatTimeDomainData(dataArray);

          // Compute RMS
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i] * dataArray[i];
          }
          const rms = Math.sqrt(sum / dataArray.length);
          const displayVolume = Math.min(1, rms * 8); // Scale for display

          setVolume(displayVolume);
          onVolumeChangeRef.current?.(displayVolume);

          if (rms > threshold) {
            // User is speaking
            clearSilenceTimer();
            if (!isSpeakingRef.current) {
              isSpeakingRef.current = true;
              setIsSpeaking(true);
              onSpeechStartRef.current?.();
            }
          } else if (isSpeakingRef.current) {
            // Silence detected — start countdown
            if (!silenceTimerRef.current) {
              silenceTimerRef.current = setTimeout(() => {
                if (isSpeakingRef.current && isActiveRef.current) {
                  isSpeakingRef.current = false;
                  setIsSpeaking(false);
                  silenceTimerRef.current = null;
                  onSpeechEndRef.current?.();
                }
              }, silenceMs);
            }
          }
        }

        rafRef.current = requestAnimationFrame(analyze);
      };

      rafRef.current = requestAnimationFrame(analyze);
    },
    [stop, threshold, silenceMs, fps, clearSilenceTimer]
  );

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop]);

  return { isActive, isSpeaking, volume, start, stop };
}
