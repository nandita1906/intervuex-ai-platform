/**
 * Analytics Page - Full analytics dashboard with charts and performance history.
 */

import React, { useEffect, useState } from 'react';
import { useAnalyticsStore } from '@/store/analyticsStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDate, getGradeColor, getScoreColor } from '@/lib/utils';
import {
  Brain,
  Calendar,
  Eye,
  Mic,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Line,
} from 'recharts';

export default function AnalyticsPage() {
  const { dashboard, history, weakAreas, fetchDashboard, fetchHistory, fetchWeakAreas } =
    useAnalyticsStore();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    fetchDashboard();
    fetchHistory();
    fetchWeakAreas();
  }, [fetchDashboard, fetchHistory, fetchWeakAreas]);

  const trendData =
    history?.map((h) => ({
      date: formatDate(h.created_at),
      overall: h.overall_score,
      technical: h.technical_score,
      communication: h.communication_score,
      confidence: h.confidence_score,
    })) || [];

  const categoryData = weakAreas?.categories
    ? Object.entries(weakAreas.categories).map(([key, val]: [string, any]) => ({
        category: key.charAt(0).toUpperCase() + key.slice(1),
        score: val.average,
        count: val.count,
      }))
    : [];

  const speechData = weakAreas?.speech
    ? [
        { metric: 'Words/Min', value: weakAreas.speech.avg_wpm, max: 200 },
        { metric: 'Filler Words', value: weakAreas.speech.avg_filler_count, max: 20, invert: true },
        { metric: 'Clarity', value: weakAreas.speech.avg_clarity * 100, max: 100 },
        { metric: 'Vocabulary', value: weakAreas.speech.avg_vocab_richness * 100, max: 100 },
      ]
    : [];

  const visionData = weakAreas?.vision
    ? [
        { subject: 'Eye Contact', value: weakAreas.vision.avg_eye_contact },
        { subject: 'Posture', value: weakAreas.vision.avg_posture },
        { subject: 'Smile', value: weakAreas.vision.avg_smile * 100 },
        { subject: 'Engagement', value: weakAreas.vision.avg_engagement || 70 },
      ]
    : [];

  return (
    <div className="container max-w-7xl py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track your progress and identify improvement areas.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {(['7d', '30d', '90d', 'all'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range === 'all' ? 'All' : range}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Sessions</p>
            <p className="text-3xl font-bold">{dashboard?.total_interviews || 0}</p>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Avg Score</p>
            <p className={`text-3xl font-bold ${getScoreColor(dashboard?.average_score || 0)}`}>
              {dashboard?.average_score || 0}
            </p>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Best Score</p>
            <p className={`text-3xl font-bold ${getScoreColor(dashboard?.best_score || 0)}`}>
              {dashboard?.best_score || 0}
            </p>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Improvement</p>
            <div className="flex items-center space-x-2">
              <p
                className={`text-3xl font-bold ${
                  (dashboard?.improvement_rate || 0) >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {(dashboard?.improvement_rate || 0) > 0 ? '+' : ''}
                {dashboard?.improvement_rate || 0}%
              </p>
              {(dashboard?.improvement_rate || 0) >= 0 ? (
                <TrendingUp className="h-5 w-5 text-emerald-400" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-400" />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Score Trends */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-lg">Score Trends</CardTitle>
        </CardHeader>
        <CardContent>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorOverall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorTech" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                <Legend />
                <Area
                  type="monotone"
                  dataKey="overall"
                  stroke="#8B5CF6"
                  fill="url(#colorOverall)"
                  strokeWidth={2}
                  name="Overall"
                />
                <Area
                  type="monotone"
                  dataKey="technical"
                  stroke="#3B82F6"
                  fill="url(#colorTech)"
                  strokeWidth={2}
                  name="Technical"
                />
                <Line
                  type="monotone"
                  dataKey="communication"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={false}
                  name="Communication"
                />
                <Line
                  type="monotone"
                  dataKey="confidence"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={false}
                  name="Confidence"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-muted-foreground">
              Complete interviews to see score trends
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Performance & Vision Analysis */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Brain className="h-5 w-5 text-violet-400" />
              <span>Category Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217.2 32.6% 17.5%)" />
                  <XAxis type="number" stroke="#888" fontSize={12} domain={[0, 100]} />
                  <YAxis type="category" dataKey="category" stroke="#888" fontSize={12} width={100} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(222.2 84% 4.9%)',
                      border: '1px solid hsl(217.2 32.6% 17.5%)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="score" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No category data yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Eye className="h-5 w-5 text-violet-400" />
              <span>Body Language Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {visionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={visionData}>
                  <PolarGrid stroke="hsl(217.2 32.6% 17.5%)" />
                  <PolarAngleAxis dataKey="subject" stroke="#888" fontSize={11} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#888" fontSize={9} />
                  <Radar
                    dataKey="value"
                    stroke="#10B981"
                    fill="#10B981"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No vision analysis data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Speech Metrics */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Mic className="h-5 w-5 text-violet-400" />
            <span>Speech Metrics</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {speechData.length > 0 ? (
            <div className="grid md:grid-cols-4 gap-6">
              {speechData.map((metric) => (
                <div key={metric.metric} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{metric.metric}</span>
                    <span className="font-medium">
                      {Math.round(metric.value)}
                      {metric.metric === 'Words/Min' ? ' wpm' : '%'}
                    </span>
                  </div>
                  <Progress
                    value={Math.min((metric.value / metric.max) * 100, 100)}
                    className={metric.invert ? 'bg-red-900/20' : ''}
                  />
                  <p className="text-xs text-muted-foreground">
                    {metric.metric === 'Words/Min'
                      ? metric.value >= 120 && metric.value <= 160
                        ? 'Good pace'
                        : metric.value < 120
                        ? 'Try speaking faster'
                        : 'Try slowing down'
                      : metric.invert
                      ? metric.value < 5
                        ? 'Excellent'
                        : 'Reduce filler words'
                      : metric.value >= 70
                      ? 'Good'
                      : 'Needs improvement'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No speech analysis data yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interview History Table */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-violet-400" />
            <span>Interview History</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {history && history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-muted-foreground font-medium">Date</th>
                    <th className="text-left py-3 px-4 text-muted-foreground font-medium">Role</th>
                    <th className="text-left py-3 px-4 text-muted-foreground font-medium">Template</th>
                    <th className="text-center py-3 px-4 text-muted-foreground font-medium">Score</th>
                    <th className="text-center py-3 px-4 text-muted-foreground font-medium">Grade</th>
                    <th className="text-right py-3 px-4 text-muted-foreground font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">{formatDate(item.created_at)}</td>
                      <td className="py-3 px-4">{item.role}</td>
                      <td className="py-3 px-4">{item.template_name}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-bold ${getScoreColor(item.overall_score)}`}>
                          {item.overall_score}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge className={getGradeColor(item.grade)}>{item.grade}</Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <a href={`/interviews/${item.id}/results`}>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No interview history yet. Start your first interview!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
