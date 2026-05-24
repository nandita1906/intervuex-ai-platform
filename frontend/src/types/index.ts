/**
 * TypeScript type definitions for IntervueX.
 */

// ─── User Types ──────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  role: 'student' | 'admin';
  plan: 'free' | 'pro';
  avatar_url: string | null;
  phone: string | null;
  bio: string | null;
  skills: string[];
  interviews_remaining: number;
  is_pro: boolean;
  can_take_interview: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
  is_new_user?: boolean;
}

// ─── Template Types ──────────────────────────────────────────────────────────

export interface CompanyTemplate {
  id: string;
  name: string;
  company_type: 'faang' | 'service' | 'startup' | 'hr' | 'technical' | 'custom';
  description: string;
  difficulty_level: 'easy' | 'medium' | 'hard' | 'expert';
  icon: string;
  color: string;
  time_limit_minutes: number;
  max_questions: number;
  supported_roles: string[];
  is_premium: boolean;
  usage_count: number;
  weight_technical: number;
  weight_communication: number;
  weight_confidence: number;
  weight_behavioral: number;
  category_distribution: Record<string, number>;
}

// ─── Interview Types ─────────────────────────────────────────────────────────

export interface InterviewSession {
  id: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  role: string;
  template_name: string;
  difficulty: string;
  max_questions: number;
  overall_difficulty: number;
  scheduled_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration_minutes: number;
  final_score_value: number | null;
  grade: string | null;
  created_at: string;
  questions?: Question[];
  final_score?: FinalScore;
  improvement_plans?: ImprovementPlan[];
}

export interface Question {
  id: string;
  text: string;
  category: string;
  difficulty: number;
  order: number;
  is_followup: boolean;
  expected_topics: string[];
  answer?: Answer;
}

export interface Answer {
  id: string;
  text: string;
  duration_seconds: number;
  technical_score: number;
  communication_score: number;
  confidence_score: number;
  behavioral_score: number;
  relevance_score: number;
  star_analysis: STARAnalysis;
  ai_feedback: string;
  key_topics_covered: string[];
  improvement_tips: string[];
  speech_metrics?: SpeechMetrics;
}

export interface STARAnalysis {
  situation: boolean;
  task: boolean;
  action: boolean;
  result: boolean;
  missing_components: string[];
  star_score: number;
}

export interface SpeechMetrics {
  words_per_minute: number;
  filler_word_count: number;
  filler_words_detail: Record<string, number>;
  vocabulary_richness: number;
  sentiment_polarity: number;
  sentiment_label: string;
  grammar_issues: GrammarIssue[];
  grammar_score: number;
  clarity_score: number;
}

export interface GrammarIssue {
  type: string;
  description: string;
  count: number;
}

export interface VisionMetrics {
  eye_contact_percentage: number;
  head_movement_score: number;
  posture_stability_score: number;
  smile_frequency: number;
  nervous_gesture_count: number;
  overall_confidence: number;
}

// ─── Score Types ─────────────────────────────────────────────────────────────

export interface FinalScore {
  id: string;
  technical_score: number;
  communication_score: number;
  confidence_score: number;
  behavioral_score: number;
  relevance_score: number;
  overall_score: number;
  grade: string;
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

export interface ImprovementPlan {
  id: string;
  focus_areas: string[];
  short_term_goals: string[];
  long_term_goals: string[];
  recommended_resources: Resource[];
  practice_questions: string[];
  timeline_weeks: number;
  ai_notes: string;
}

export interface Resource {
  title: string;
  type: 'book' | 'course' | 'platform';
  url?: string;
}

// ─── Analytics Types ─────────────────────────────────────────────────────────

export interface DashboardData {
  total_interviews: number;
  average_score: number;
  best_score: number;
  best_grade: string;
  category_averages: {
    technical: number;
    communication: number;
    confidence: number;
    behavioral: number;
  };
  recent_trend: TrendPoint[];
  improvement_rate: number;
  interviews_remaining: number;
  plan: string;
}

export interface TrendPoint {
  overall_score: number;
  created_at: string;
  grade: string;
}

export interface PerformanceHistory {
  id: string;
  overall_score: number;
  technical_score: number;
  communication_score: number;
  confidence_score: number;
  behavioral_score: number;
  grade: string;
  created_at: string;
  role: string;
  template_name: string;
}

// ─── Payment Types ───────────────────────────────────────────────────────────

export interface SubscriptionStatus {
  plan: string;
  status: string;
  cancel_at_period_end: boolean;
  current_period_end: string | null;
}
