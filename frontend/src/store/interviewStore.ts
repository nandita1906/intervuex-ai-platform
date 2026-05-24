/**
 * Interview Store - Zustand store for interview session state.
 */

import { create } from 'zustand';
import type { InterviewSession, Question, CompanyTemplate } from '@/types';
import api from '@/lib/api';

interface InterviewState {
  sessions: InterviewSession[];
  currentSession: InterviewSession | null;
  currentQuestion: Question | null;
  templates: CompanyTemplate[];
  isLoading: boolean;
  isInterviewActive: boolean;

  // Actions
  fetchSessions: () => Promise<void>;
  fetchTemplates: () => Promise<void>;
  createInterview: (templateId: string, role: string, duration: number) => Promise<InterviewSession>;
  startInterview: (sessionId: string) => Promise<void>;
  submitAnswer: (sessionId: string, questionId: string, text: string, duration: number) => Promise<{ is_complete: boolean }>;
  endInterview: (sessionId: string) => Promise<void>;
  fetchSessionDetail: (sessionId: string) => Promise<InterviewSession>;
  setCurrentQuestion: (question: Question | null) => void;
}

export const useInterviewStore = create<InterviewState>()((set, get) => ({
  sessions: [],
  currentSession: null,
  currentQuestion: null,
  templates: [],
  isLoading: false,
  isInterviewActive: false,

  fetchSessions: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/interviews/');
      set({ sessions: response.data.results || response.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchTemplates: async () => {
    try {
      const response = await api.get('/templates/');
      set({ templates: response.data.results || response.data });
    } catch {
      // Fallback handled by UI
    }
  },

  createInterview: async (templateId: string, role: string, duration: number) => {
    const response = await api.post('/interviews/create/', {
      template_id: templateId,
      role,
      duration_minutes: duration,
    });
    const session = response.data;
    set((state) => ({
      sessions: [session, ...state.sessions],
      currentSession: session,
    }));
    return session;
  },

  startInterview: async (sessionId: string) => {
    set({ isLoading: true });
    const response = await api.post(`/interviews/${sessionId}/start/`);
    const { session, current_question } = response.data;
    set({
      currentSession: session,
      currentQuestion: current_question,
      isInterviewActive: true,
      isLoading: false,
    });
  },

  submitAnswer: async (sessionId: string, questionId: string, text: string, duration: number) => {
    const response = await api.post(`/interviews/${sessionId}/answer/`, {
      question_id: questionId,
      text,
      duration_seconds: duration,
    });

    const data = response.data;

    if (data.is_complete) {
      set({ isInterviewActive: false, currentQuestion: null });
    } else {
      set({ currentQuestion: data.next_question });
    }

    return data;
  },

  endInterview: async (sessionId: string) => {
    await api.post(`/interviews/${sessionId}/end/`);
    set({ isInterviewActive: false, currentQuestion: null, currentSession: null });
  },

  fetchSessionDetail: async (sessionId: string) => {
    const response = await api.get(`/interviews/${sessionId}/`);
    set({ currentSession: response.data });
    return response.data;
  },

  setCurrentQuestion: (question: Question | null) => {
    set({ currentQuestion: question });
  },
}));
