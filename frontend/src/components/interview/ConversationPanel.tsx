/**
 * ConversationPanel - Chat-style conversation view for the voice interview.
 * Shows the back-and-forth conversation between AI interviewer and candidate.
 */

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { VoiceVisualizer } from './VoiceVisualizer';

export interface ConversationMessage {
  id: string;
  role: 'ai' | 'user';
  text: string;
  timestamp: Date;
  isInterim?: boolean;
}

interface ConversationPanelProps {
  messages: ConversationMessage[];
  isAISpeaking: boolean;
  isUserSpeaking: boolean;
  interimText?: string;
}

export function ConversationPanel({
  messages,
  isAISpeaking,
  isUserSpeaking,
  interimText,
}: ConversationPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimText]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
      {/* Welcome message */}
      {messages.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-muted-foreground py-8"
        >
          <Bot className="h-12 w-12 mx-auto mb-3 text-violet-400" />
          <p className="text-lg font-medium">AI Interviewer</p>
          <p className="text-sm mt-1">
            Your interview is about to begin. The AI will ask questions and you
            can respond by speaking naturally.
          </p>
        </motion.div>
      )}

      {/* Conversation messages */}
      <AnimatePresence initial={false}>
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div
              className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
                msg.role === 'ai'
                  ? 'bg-violet-500/20 text-violet-400'
                  : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              {msg.role === 'ai' ? (
                <Bot className="h-5 w-5" />
              ) : (
                <User className="h-5 w-5" />
              )}
            </div>

            {/* Message bubble */}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                msg.role === 'ai'
                  ? 'bg-violet-500/10 border border-violet-500/20 text-foreground'
                  : 'bg-emerald-500/10 border border-emerald-500/20 text-foreground'
              } ${msg.isInterim ? 'opacity-60' : ''}`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              <span className="text-[10px] text-muted-foreground mt-1 block">
                {msg.timestamp.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Live interim text from user */}
      {isUserSpeaking && interimText && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex gap-3 flex-row-reverse"
        >
          <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-emerald-500/20 text-emerald-400">
            <User className="h-5 w-5" />
          </div>
          <div className="max-w-[75%] rounded-2xl px-4 py-3 bg-emerald-500/5 border border-emerald-500/10 border-dashed">
            <p className="text-sm leading-relaxed text-muted-foreground italic">
              {interimText}
            </p>
            <VoiceVisualizer isActive type="user" className="mt-2" />
          </div>
        </motion.div>
      )}

      {/* AI speaking indicator */}
      {isAISpeaking && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex gap-3"
        >
          <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-violet-500/20 text-violet-400">
            <Bot className="h-5 w-5" />
          </div>
          <div className="rounded-2xl px-4 py-3 bg-violet-500/5 border border-violet-500/10">
            <VoiceVisualizer isActive type="ai" />
          </div>
        </motion.div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
