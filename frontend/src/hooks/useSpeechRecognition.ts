/**
 * useSpeechRecognition - Real-time speech-to-text using Web Speech API.
 * Converts user's voice to text for the interview conversation.
 */

import { useState, useRef, useCallback, useEffect } from 'react';

// Extend Window for SpeechRecognition API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export interface UseSpeechRecognitionReturn {
  /** Current transcript (final + interim) */
  transcript: string;
  /** Only the finalized text */
  finalTranscript: string;
  /** Interim (in-progress) text */
  interimTranscript: string;
  /** Whether actively listening */
  isListening: boolean;
  /** Whether browser supports Speech Recognition */
  isSupported: boolean;
  /** Start listening */
  startListening: () => void;
  /** Stop listening and return final transcript */
  stopListening: () => string;
  /** Reset transcript */
  resetTranscript: () => void;
  /** Any error message */
  error: string | null;
}

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const finalTranscriptRef = useRef('');

  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Initialize recognition instance
  useEffect(() => {
    if (!isSupported) return;

    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }

      if (final) {
        finalTranscriptRef.current += final;
        setFinalTranscript(finalTranscriptRef.current);
      }
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'no-speech') return; // Ignore no-speech
      if (event.error === 'aborted') return; // Ignore manual abort
      console.error('Speech recognition error:', event.error);
      setError(event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      // Auto-restart if we're supposed to be listening
      if (isListening && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch {
          // Already started
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [isSupported]); // eslint-disable-line react-hooks/exhaustive-deps

  const startListening = useCallback(() => {
    if (!recognitionRef.current || !isSupported) {
      setError('Speech recognition not supported in this browser');
      return;
    }

    setError(null);
    finalTranscriptRef.current = '';
    setFinalTranscript('');
    setInterimTranscript('');

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      // Already started, restart
      recognitionRef.current.stop();
      setTimeout(() => {
        recognitionRef.current?.start();
        setIsListening(true);
      }, 100);
    }
  }, [isSupported]);

  const stopListening = useCallback((): string => {
    if (recognitionRef.current) {
      setIsListening(false);
      recognitionRef.current.stop();
    }
    setInterimTranscript('');
    return finalTranscriptRef.current.trim();
  }, []);

  const resetTranscript = useCallback(() => {
    finalTranscriptRef.current = '';
    setFinalTranscript('');
    setInterimTranscript('');
  }, []);

  return {
    transcript: (finalTranscript + interimTranscript).trim(),
    finalTranscript: finalTranscript.trim(),
    interimTranscript: interimTranscript.trim(),
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error,
  };
}
