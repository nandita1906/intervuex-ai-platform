/**
 * VoiceControls - Main control bar for the voice interview.
 * Push-to-talk button, mic visualizer, and status indicators.
 */

import { } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Volume2, VolumeX, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VoiceVisualizer } from './VoiceVisualizer';

interface VoiceControlsProps {
  isListening: boolean;
  isAILoading: boolean;
  isAISpeaking: boolean;
  isMuted: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopAI: () => void;
  onToggleMute: () => void;
  onSendText?: () => void;
  hasTranscript: boolean;
  mode: 'voice' | 'text';
}

export function VoiceControls({
  isListening,
  isAILoading,
  isAISpeaking,
  isMuted,
  onStartListening,
  onStopListening,
  onStopAI,
  onToggleMute,
  onSendText,
  hasTranscript,
  mode,
}: VoiceControlsProps) {
  return (
    <div className="border-t border-border bg-background/80 backdrop-blur-sm px-6 py-4">
      <div className="flex items-center justify-center gap-4">
        {/* Mute toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleMute}
          className="rounded-full h-10 w-10"
          title={isMuted ? 'Unmute AI' : 'Mute AI'}
        >
          {isMuted ? (
            <VolumeX className="h-5 w-5 text-muted-foreground" />
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </Button>

        {/* AI status */}
        {isAILoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>AI is thinking...</span>
          </div>
        )}

        {isAISpeaking && (
          <div className="flex items-center gap-2">
            <VoiceVisualizer isActive type="ai" />
            <span className="text-sm text-violet-400">AI is speaking...</span>
            <Button variant="ghost" size="sm" onClick={onStopAI} className="text-xs">
              Skip
            </Button>
          </div>
        )}

        {/* Main mic button - Push to talk */}
        {!isAISpeaking && !isAILoading && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={isListening ? onStopListening : onStartListening}
            className={`relative rounded-full h-16 w-16 flex items-center justify-center transition-all duration-300 ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30'
                : 'bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/30'
            }`}
            title={isListening ? 'Stop speaking (send answer)' : 'Start speaking'}
          >
            {/* Pulse ring when listening */}
            {isListening && (
              <motion.div
                className="absolute inset-0 rounded-full bg-red-500/30"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
            {isListening ? (
              <MicOff className="h-7 w-7 text-white relative z-10" />
            ) : (
              <Mic className="h-7 w-7 text-white relative z-10" />
            )}
          </motion.button>
        )}

        {/* Send text button (when in voice mode and has transcript) */}
        {!isListening && hasTranscript && !isAISpeaking && mode === 'text' && (
          <Button variant="gradient" size="sm" onClick={onSendText}>
            <Send className="h-4 w-4 mr-2" />
            Send
          </Button>
        )}

        {/* Status text */}
        <div className="text-sm text-muted-foreground min-w-[120px]">
          {isListening && (
            <div className="flex items-center gap-2">
              <VoiceVisualizer isActive type="user" />
              <span className="text-emerald-400">Listening...</span>
            </div>
          )}
          {!isListening && !isAISpeaking && !isAILoading && (
            <span>Click mic to speak</span>
          )}
        </div>
      </div>
    </div>
  );
}
