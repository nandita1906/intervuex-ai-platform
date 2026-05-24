/**
 * Interview Results Page - Shows final score, detailed breakdown, and improvement plan.
 */

import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useInterviewStore } from '@/store/interviewStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDate, getGradeColor, getScoreColor } from '@/lib/utils';
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  Download,
  MessageSquare,
  Target,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export default function InterviewResultsPage() {
  const { id } = useParams<{ id: string }>();
  const { currentSession, fetchSessionDetail, isLoading } = useInterviewStore();

  useEffect(() => {
    if (id) fetchSessionDetail(id);
  }, [id, fetchSessionDetail]);

  if (isLoading || !currentSession) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500" />
      </div>
    );
  }

  const score = currentSession.final_score;
  const answers = (currentSession.questions || []).map(q => q.answer).filter(Boolean) as NonNullable<typeof currentSession.questions>[number]['answer'][];

  const radarData = score
    ? [
        { subject: 'Technical', value: score.technical_score },
        { subject: 'Communication', value: score.communication_score },
        { subject: 'Confidence', value: score.confidence_score },
        { subject: 'Behavioral', value: score.behavioral_score },
        { subject: 'Relevance', value: score.relevance_score },
      ]
    : [];

  const questionScores = answers.map((a, i) => ({
    name: `Q${i + 1}`,
    score: a ? Math.round((a.technical_score + a.communication_score + a.confidence_score + a.behavioral_score + a.relevance_score) / 5) : 0,
  }));

  return (
    <div className="container max-w-6xl py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Interview Results</h1>
            <p className="text-muted-foreground text-sm">
              {currentSession.role} · {currentSession.template_name} ·{' '}
              {formatDate(currentSession.created_at)}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export PDF
        </Button>
      </div>

      {/* Overall Score Hero */}
      {score && (
        <Card className="glass overflow-hidden">
          <div className="bg-gradient-to-r from-violet-600/20 to-indigo-600/20 p-8">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="text-center md:text-left mb-6 md:mb-0">
                <p className="text-muted-foreground mb-2">Overall Score</p>
                <div className="flex items-baseline space-x-3">
                  <span className={`text-7xl font-bold ${getScoreColor(score.overall_score)}`}>
                    {score.overall_score}
                  </span>
                  <span className="text-2xl text-muted-foreground">/100</span>
                </div>
                <Badge className={`mt-3 text-lg px-4 py-1 ${getGradeColor(score.grade)}`}>
                  Grade: {score.grade}
                </Badge>
              </div>

              <div className="w-64 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(217.2 32.6% 17.5%)" />
                    <PolarAngleAxis dataKey="subject" stroke="#888" fontSize={11} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#888" fontSize={9} />
                    <Radar
                      dataKey="value"
                      stroke="#8B5CF6"
                      fill="#8B5CF6"
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Score Breakdown */}
      {score && (
        <div className="grid md:grid-cols-5 gap-4">
          {[
            { label: 'Technical', value: score.technical_score, icon: Brain },
            { label: 'Communication', value: score.communication_score, icon: MessageSquare },
            { label: 'Confidence', value: score.confidence_score, icon: Award },
            { label: 'Behavioral', value: score.behavioral_score, icon: Target },
            { label: 'Relevance', value: score.relevance_score, icon: CheckCircle2 },
          ].map((item) => (
            <Card key={item.label} className="glass">
              <CardContent className="pt-4 text-center">
                <item.icon className="h-6 w-6 mx-auto mb-2 text-violet-400" />
                <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                <p className={`text-2xl font-bold ${getScoreColor(item.value)}`}>
                  {item.value}
                </p>
                <Progress value={item.value} className="mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Per-Question Performance */}
      {questionScores.length > 0 && (
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-lg">Question-by-Question Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={questionScores}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(217.2 32.6% 17.5%)" />
                <XAxis dataKey="name" stroke="#888" fontSize={12} />
                <YAxis stroke="#888" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(222.2 84% 4.9%)',
                    border: '1px solid hsl(217.2 32.6% 17.5%)',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="score" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Strengths & Weaknesses */}
      {score && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <ThumbsUp className="h-5 w-5 text-emerald-400" />
                <span>Strengths</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {(score.strengths || []).map((s, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-sm">{s}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-lg flex items-center space-x-2">
                <ThumbsDown className="h-5 w-5 text-red-400" />
                <span>Areas to Improve</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {(score.weaknesses || []).map((w, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <XCircle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
                    <span className="text-sm">{w}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Improvement Plan */}
      {currentSession.improvement_plans && currentSession.improvement_plans.length > 0 && (
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-violet-400" />
              <span>Improvement Plan</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentSession.improvement_plans.map((plan, i) => (
              <div key={i} className="p-4 rounded-lg bg-white/5 space-y-2">
                {plan.focus_areas?.map((area, j) => (
                  <div key={j} className="mb-3">
                    <h4 className="font-medium">{area}</h4>
                    {plan.short_term_goals?.[j] && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Goal: {plan.short_term_goals[j]}
                      </p>
                    )}
                  </div>
                ))}
                {plan.recommended_resources?.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {plan.recommended_resources.map((r, k) => (
                      <p key={k} className="text-sm text-violet-400">
                        <BookOpen className="h-3 w-3 inline mr-1" />
                        {r.title} ({r.type})
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4 pb-8">
        <Link to="/interviews/new">
          <Button variant="gradient" size="lg">
            Practice Again
          </Button>
        </Link>
        <Link to="/analytics">
          <Button variant="outline" size="lg">
            <BarChart3 className="h-4 w-4 mr-2" />
            View Analytics
          </Button>
        </Link>
      </div>
    </div>
  );
}
