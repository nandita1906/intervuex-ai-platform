/**
 * Dashboard Page - Main user dashboard with stats and recent activity.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useAnalyticsStore } from '@/store/analyticsStore';
import { useInterviewStore } from '@/store/interviewStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDate, getGradeColor, getScoreColor } from '@/lib/utils';
import {
  BarChart3,
  Brain,
  Calendar,
  ChevronRight,
  Play,
  Plus,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { dashboard, fetchDashboard } = useAnalyticsStore();
  const { sessions, fetchSessions } = useInterviewStore();
  // Note: fetchSessions is defined in the store

  React.useEffect(() => {
    fetchDashboard();
    fetchSessions();
  }, [fetchDashboard, fetchSessions]);

  const radarData = dashboard?.category_averages
    ? [
        { subject: 'Technical', value: dashboard.category_averages.technical },
        { subject: 'Communication', value: dashboard.category_averages.communication },
        { subject: 'Confidence', value: dashboard.category_averages.confidence },
        { subject: 'Behavioral', value: dashboard.category_averages.behavioral },
      ]
    : [];

  const trendData = dashboard?.recent_trend?.map((t) => ({
    date: formatDate(t.created_at),
    score: t.overall_score,
    grade: t.grade,
  })) || [];

  return (
    <div className="container max-w-7xl py-8 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {user?.first_name || user?.username} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's your interview prep overview.
          </p>
        </div>
        <Link to="/interviews/new">
          <Button variant="gradient" size="lg">
            <Plus className="h-4 w-4 mr-2" />
            New Interview
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Interviews</p>
                <p className="text-3xl font-bold">{dashboard?.total_interviews || 0}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-violet-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Score</p>
                <p className={`text-3xl font-bold ${getScoreColor(dashboard?.average_score || 0)}`}>
                  {dashboard?.average_score || 0}
                </p>
              </div>
              <Target className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Best Score</p>
                <p className={`text-3xl font-bold ${getGradeColor(dashboard?.best_grade || 'C')}`}>
                  {dashboard?.best_score || 0}
                </p>
              </div>
              <Trophy className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Improvement</p>
                <p className={`text-3xl font-bold ${(dashboard?.improvement_rate || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {(dashboard?.improvement_rate || 0) > 0 ? '+' : ''}{dashboard?.improvement_rate || 0}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Performance Trend */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-lg">Performance Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217.2 32.6% 17.5%)" />
                  <XAxis dataKey="date" stroke="#888" fontSize={12} />
                  <YAxis stroke="#888" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(222.2 84% 4.9%)',
                      border: '1px solid hsl(217.2 32.6% 17.5%)',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#8B5CF6"
                    strokeWidth={2}
                    dot={{ fill: '#8B5CF6', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Complete an interview to see your trend
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skills Radar */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-lg">Skills Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(217.2 32.6% 17.5%)" />
                  <PolarAngleAxis dataKey="subject" stroke="#888" fontSize={12} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#888" fontSize={10} />
                  <Radar
                    dataKey="value"
                    stroke="#8B5CF6"
                    fill="#8B5CF6"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Complete an interview to see skills breakdown
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Plan Status & Recent Interviews */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Plan Status */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              Your Plan
              <Badge variant={user?.is_pro ? 'success' : 'secondary'}>
                {user?.plan?.toUpperCase()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!user?.is_pro && (
              <>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Interviews Used</span>
                    <span>{2 - (user?.interviews_remaining || 0)}/2</span>
                  </div>
                  <Progress value={((2 - (user?.interviews_remaining || 0)) / 2) * 100} />
                </div>
                <Link to="/pricing">
                  <Button variant="gradient" className="w-full" size="sm">
                    <Zap className="h-4 w-4 mr-2" />
                    Upgrade to Pro
                  </Button>
                </Link>
              </>
            )}
            {user?.is_pro && (
              <p className="text-sm text-muted-foreground">
                Unlimited interviews. You're all set!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent Interviews */}
        <Card className="glass lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              Recent Interviews
              <Link to="/interviews">
                <Button variant="ghost" size="sm">
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sessions.slice(0, 5).map((session) => (
                <Link
                  key={session.id}
                  to={`/interviews/${session.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-violet-500/20 flex items-center justify-center">
                      <Brain className="h-5 w-5 text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{session.role}</p>
                      <p className="text-xs text-muted-foreground">
                        {session.template_name} · {formatDate(session.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        session.status === 'completed'
                          ? 'success'
                          : session.status === 'in_progress'
                          ? 'warning'
                          : 'secondary'
                      }
                    >
                      {session.status.replace('_', ' ')}
                    </Badge>
                    {session.final_score_value && (
                      <p className={`text-sm font-bold mt-1 ${getScoreColor(session.final_score_value)}`}>
                        {session.final_score_value}/100
                      </p>
                    )}
                  </div>
                </Link>
              ))}
              {sessions.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Brain className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No interviews yet. Start your first one!</p>
                  <Link to="/interviews/new" className="mt-3 inline-block">
                    <Button variant="gradient" size="sm">
                      <Play className="h-4 w-4 mr-2" />
                      Start Interview
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
