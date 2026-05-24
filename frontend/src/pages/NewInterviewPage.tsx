/**
 * New Interview Page - Setup and start a new interview session.
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterviewStore } from '@/store/interviewStore';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowRight,
  Building2,
  Loader2,
  Rocket,
  Target,
  Zap,
} from 'lucide-react';

export default function NewInterviewPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { templates, fetchTemplates, createInterview, isLoading } = useInterviewStore();

  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [role, setRole] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [maxQuestions, setMaxQuestions] = useState(8);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleStart = async () => {
    if (!selectedTemplate || !role.trim()) return;
    try {
      const session = await createInterview(
        selectedTemplate,
        role.trim(),
        maxQuestions * 3, // approx duration from question count
      );
      if (session?.id) {
        navigate(`/interviews/${session.id}/room`);
      }
    } catch (err) {
      console.error('Failed to create session:', err);
    }
  };

  const templateIcons: Record<string, string> = {
    faang: '🏢',
    service: '🏗️',
    startup: '🚀',
    hr: '👥',
    technical: '💻',
    custom: '⚙️',
  };

  const noInterviewsLeft = !user?.is_pro && (user?.interviews_remaining ?? 2) <= 0;

  return (
    <div className="container max-w-4xl py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">New Interview</h1>
        <p className="text-muted-foreground mt-1">
          Configure your mock interview session.
        </p>
      </div>

      {noInterviewsLeft && (
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardContent className="flex items-center justify-between pt-6">
            <div>
              <p className="font-medium text-yellow-400">No interviews remaining</p>
              <p className="text-sm text-muted-foreground">
                Upgrade to Pro for unlimited interviews.
              </p>
            </div>
            <Button variant="gradient" size="sm" onClick={() => navigate('/pricing')}>
              <Zap className="h-4 w-4 mr-2" />
              Upgrade
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Template Selection */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Building2 className="h-5 w-5 text-violet-400" />
            <span>Select Company Template</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-3">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTemplate(t.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedTemplate === t.id
                    ? 'border-violet-500 bg-violet-500/10 ring-2 ring-violet-500/50'
                    : 'border-border hover:border-violet-500/50 hover:bg-white/5'
                }`}
              >
                <div className="text-2xl mb-2">
                  {templateIcons[t.company_type] || '🏢'}
                </div>
                <p className="font-medium text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t.company_type.toUpperCase()} · {t.difficulty_level}
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Role & Config */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Target className="h-5 w-5 text-violet-400" />
            <span>Interview Configuration</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Role */}
          <div>
            <label className="text-sm font-medium mb-2 block">Target Role</label>
            <Input
              placeholder="e.g., Senior Software Engineer, Product Manager, Data Scientist"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>

          {/* Difficulty */}
          <div>
            <label className="text-sm font-medium mb-3 block">Difficulty Level</label>
            <div className="grid grid-cols-3 gap-3">
              {(['easy', 'medium', 'hard'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    difficulty === d
                      ? d === 'easy'
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : d === 'medium'
                        ? 'border-yellow-500 bg-yellow-500/10'
                        : 'border-red-500 bg-red-500/10'
                      : 'border-border hover:bg-white/5'
                  }`}
                >
                  <p className="font-medium text-sm capitalize">{d}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {d === 'easy'
                      ? 'Entry level'
                      : d === 'medium'
                      ? '2-5 years'
                      : 'Senior+'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Max Questions */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Number of Questions: {maxQuestions}
            </label>
            <input
              type="range"
              min={3}
              max={15}
              value={maxQuestions}
              onChange={(e) => setMaxQuestions(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>3 (Quick)</span>
              <span>8 (Standard)</span>
              <span>15 (Thorough)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Start Button */}
      <div className="flex justify-end">
        <Button
          variant="gradient"
          size="lg"
          onClick={handleStart}
          disabled={!selectedTemplate || !role.trim() || isLoading || noInterviewsLeft}
          className="px-8"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Creating Session...
            </>
          ) : (
            <>
              <Rocket className="h-5 w-5 mr-2" />
              Start Interview
              <ArrowRight className="h-5 w-5 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
