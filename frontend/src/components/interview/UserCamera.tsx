/**
 * UserCamera — Full live camera panel for the interview room.
 * Renders the user's webcam feed with overlaid status indicators.
 */

import { forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, VideoOff } from 'lucide-react';
import { AudioWaveform } from './AudioWaveform';

interface UserCameraProps {
  isCameraOn: boolean;
  isMicOn: boolean;
  isRecording: boolean;
  isSpeaking: boolean;
  volume: number;
  timeElapsed: string;
  confidenceScore?: number;
  userName?: string;
}

export const UserCamera = forwardRef<HTMLVideoElement, UserCameraProps>(
  (
    {
      isCameraOn,
      isMicOn,
      isRecording,
      isSpeaking,
      volume,
      timeElapsed,
      confidenceScore = 0,
      userName = 'You',
    },
    ref
  ) => {
    return (
      <div className="relative w-full h-full bg-gray-950 overflow-hidden">
        {/* ── Camera feed ── */}
        <video
          ref={ref}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isCameraOn ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transform: 'scaleX(-1)' }} // Mirror effect
        />

        {/* ── Camera off overlay ── */}
        <AnimatePresence>
          {!isCameraOn && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <VideoOff className="h-16 w-16 text-gray-600 mb-3" />
              <p className="text-gray-500 text-sm">Camera is off</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Speaking glow border ── */}
        <AnimatePresence>
          {isSpeaking && (
            <motion.div
              className="absolute inset-0 pointer-events-none rounded-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                boxShadow: 'inset 0 0 0 3px #10b981, inset 0 0 30px rgba(16,185,129,0.2)',
              }}
            />
          )}
        </AnimatePresence>

        {/* ── Top-left: Recording indicator + timer ── */}
        <div className="absolute top-4 left-4 flex items-center gap-3">
          {isRecording && (
            <motion.div
              className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.span
                className="w-2 h-2 rounded-full bg-red-500"
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
              <span className="text-white text-xs font-medium">REC</span>
            </motion.div>
          )}
          <div className="bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <span className="text-white font-mono text-xs">{timeElapsed}</span>
          </div>
        </div>

        {/* ── Top-right: Mic status ── */}
        <div className="absolute top-4 right-4">
          <div
            className={`p-2 rounded-full backdrop-blur-sm ${
              isMicOn ? 'bg-black/60' : 'bg-red-500/80'
            }`}
          >
            {isMicOn ? (
              <Mic className="h-4 w-4 text-white" />
            ) : (
              <MicOff className="h-4 w-4 text-white" />
            )}
          </div>
        </div>

        {/* ── Bottom info bar ── */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
          {/* Waveform (visible when speaking) */}
          <AnimatePresence>
            {isSpeaking && (
              <motion.div
                className="mb-3"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <AudioWaveform
                  volume={volume}
                  color="#10b981"
                  bars={28}
                  height={36}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-xs font-bold text-white">
                {userName[0]?.toUpperCase()}
              </div>
              <span className="text-white text-sm font-medium">{userName}</span>
            </div>

            {/* Confidence bar */}
            {confidenceScore > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-white/60 text-xs">Confidence</span>
                <div className="w-20 h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-emerald-400"
                    animate={{ width: `${confidenceScore}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className="text-white/80 text-xs font-mono">
                  {confidenceScore}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

UserCamera.displayName = 'UserCamera';
