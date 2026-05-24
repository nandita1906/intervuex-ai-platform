// ✨ SAME IMPORTS
import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import { useInterviewStore } from '@/store/interviewStore';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useVAD } from '@/hooks/useVAD';
import { AIAvatar, type AvatarState } from '@/components/interview/AIAvatar';
import { UserCamera } from '@/components/interview/UserCamera';
import { useAuthStore } from '@/store/authStore';
import LiveMetrics from "@/components/interview/LiveMetrics";

type Phase =
  | 'init'
  | 'ai-speaking'
  | 'listening'
  | 'user-speaking'
  | 'processing'
  | 'complete';

export default function InterviewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [metrics, setMetrics] = useState<any[]>([]);

  const {
    currentSession,
    currentQuestion,
    fetchSessionDetail,
    startInterview,
    submitAnswer,
  } = useInterviewStore();

  const [phase, setPhase] = useState<Phase>('init');
  const [questionNumber, setQuestionNumber] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [questionTime, setQuestionTime] = useState(0);
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [isCameraOn, setIsCameraOn] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<any>(null);
  const lastSpokenIdRef = useRef<string | null>(null);
  const phaseRef = useRef<Phase>('init');
  const pendingAnswerRef = useRef('');

  const setPhaseSync = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };

  const { isSpeaking: isAISpeaking, speak: speakText } =
    useTextToSpeech('nova');

  const {
    transcript,
    finalTranscript,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const handleSpeechStart = () => {
    if (phaseRef.current === 'listening') {
      setPhaseSync('user-speaking');
    }
  };

  const handleSpeechEnd = () => {
    if (phaseRef.current === 'user-speaking') {
      pendingAnswerRef.current =
        finalTranscript.trim() || transcript.trim();
      setPhaseSync('processing');
    }
  };

  const { isSpeaking: vadIsSpeaking, volume, start: vadStart, stop: vadStop } =
    useVAD({
      threshold: 0.014,
      silenceMs: 900,
      onSpeechStart: handleSpeechStart,
      onSpeechEnd: handleSpeechEnd,
    });

  /* 🎥 CAMERA */
  useEffect(() => {
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        setIsCameraOn(false);
      }
    })();
  }, []);

  /* 🚀 START */
  useEffect(() => {
    if (!id) return;
    (async () => {
      await fetchSessionDetail(id);
      await startInterview(id);
    })();
  }, [id]);

  /* ⏱ TIMER + LIVE METRICS */
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeElapsed((t) => t + 1);
      setQuestionTime((t) => t + 1);

      // 📊 Live metrics
      setMetrics((prev) => [
        ...prev.slice(-20),
        {
          time: prev.length,
          confidence: Math.random() * 100,
          eye: Math.random() * 100,
        },
      ]);
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, []);

  /* 🤖 SPEAK */
  useEffect(() => {
    if (!currentQuestion) return;
    if (currentQuestion.id === lastSpokenIdRef.current) return;

    lastSpokenIdRef.current = currentQuestion.id;
    setPhaseSync('ai-speaking');
    speakText(currentQuestion.text);
  }, [currentQuestion]);

  /* 🎧 LISTEN */
  useEffect(() => {
    if (phaseRef.current !== 'ai-speaking') return;
    if (isAISpeaking) return;

    const t = setTimeout(() => {
      setPhaseSync('listening');
      resetTranscript();
      startListening();
      if (streamRef.current) vadStart(streamRef.current);
    }, 400);

    return () => clearTimeout(t);
  }, [isAISpeaking]);

  /* 🧠 PROCESS */
  useEffect(() => {
    if (phase !== 'processing') return;

    const answer = pendingAnswerRef.current;
    pendingAnswerRef.current = '';

    vadStop();
    stopListening();

    if (!answer) {
      setPhaseSync('listening');
      startListening();
      return;
    }

    (async () => {
      setConfidenceScore(Math.floor(65 + Math.random() * 30));

      const result = await submitAnswer(
        id!,
        currentQuestion!.id,
        answer,
        questionTime
      );

      setQuestionTime(0);
      setQuestionNumber((n) => n + 1);

      if (result.is_complete) {
        setPhaseSync('complete');
        await speakText('Interview completed. Great job!');
        setTimeout(() => navigate(`/interviews/${id}/results`), 2000);
      }
    })();
  }, [phase]);

  /* 🎯 STATES */
  const avatarState: AvatarState =
    phase === 'ai-speaking'
      ? 'speaking'
      : phase === 'processing'
      ? 'thinking'
      : 'listening';

  const isUserSpeaking = phase === 'user-speaking' || vadIsSpeaking;

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col">

      {/* TOP */}
      <div className="flex justify-between px-6 h-14 items-center border-b border-white/10">
        <h1>IntervueX</h1>
        <span>{formatTime(timeElapsed)}</span>
      </div>

      {/* MAIN */}
      <div className="flex flex-1">

        {/* USER */}
        <div className="w-1/2 relative">
          <UserCamera
            ref={videoRef}
            isCameraOn={isCameraOn}
            isRecording={isUserSpeaking}
            isSpeaking={isUserSpeaking}
            volume={volume}
            timeElapsed={formatTime(questionTime)}
            confidenceScore={confidenceScore}
            userName={user?.first_name || 'You'}
          />
        </div>

        {/* AI */}
        <div className="w-1/2 relative flex items-center justify-center">

          <AIAvatar
            state={avatarState}
            currentQuestion={currentQuestion?.text}
            questionNumber={questionNumber}
            totalQuestions={10}
          />

          {/* 📊 LIVE GRAPH */}
          <div className="absolute bottom-4 right-4 bg-black/50 p-3 rounded-xl">
            <LiveMetrics data={metrics} />
          </div>

        </div>
      </div>

      {/* STATUS */}
      <div className="h-10 flex items-center justify-center text-sm opacity-70">
        {phase}
      </div>
    </div>
  );
}