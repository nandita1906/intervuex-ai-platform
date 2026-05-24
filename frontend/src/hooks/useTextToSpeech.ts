/**
 * useTextToSpeech - AI interviewer voice using OpenAI TTS API.
 * Sends text to the AI service TTS endpoint and plays the audio.
 */

import { useState, useRef, useCallback } from 'react';

const AI_SERVICE_URL =
  import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8001';

export interface UseTextToSpeechReturn {
  /** Whether audio is currently playing */
  isSpeaking: boolean;
  /** Whether audio is loading */
  isLoading: boolean;
  /** Speak the given text */
  speak: (text: string) => Promise<void>;
  /** Stop speaking */
  stop: () => void;
  /** Error message if any */
  error: string | null;
}

export function useTextToSpeech(
  voice: string = 'nova'
): UseTextToSpeechReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsSpeaking(false);
    setIsLoading(false);
  }, []);

  const speak = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      // Stop any current speech
      stop();

      setIsLoading(true);
      setError(null);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch(`${AI_SERVICE_URL}/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: text,
            voice: voice,
            speed: 1.0,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`TTS request failed: ${response.status}`);
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);

        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        audio.onplay = () => {
          setIsLoading(false);
          setIsSpeaking(true);
        };

        audio.onended = () => {
          setIsSpeaking(false);
          URL.revokeObjectURL(audioUrl);
          audioRef.current = null;
        };

        audio.onerror = () => {
          setIsSpeaking(false);
          setIsLoading(false);
          setError('Failed to play audio');
          URL.revokeObjectURL(audioUrl);
          audioRef.current = null;
        };

        await audio.play();
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;

        const message = err instanceof Error ? err.message : 'TTS failed';
        console.error('TTS error:', message);
        setError(message);
        setIsLoading(false);
        setIsSpeaking(false);

        // Fallback to browser TTS if OpenAI TTS fails
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = 1.0;
          utterance.pitch = 1.0;
          // Try to use a natural-sounding voice
          const voices = window.speechSynthesis.getVoices();
          const preferred = voices.find(
            (v) =>
              v.name.includes('Google') ||
              v.name.includes('Natural') ||
              v.name.includes('Samantha')
          );
          if (preferred) utterance.voice = preferred;

          utterance.onstart = () => {
            setIsSpeaking(true);
            setError(null);
          };
          utterance.onend = () => setIsSpeaking(false);

          window.speechSynthesis.speak(utterance);
        }
      }
    },
    [voice, stop]
  );

  return {
    isSpeaking,
    isLoading,
    speak,
    stop,
    error,
  };
}
