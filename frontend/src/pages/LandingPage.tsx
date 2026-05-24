/**
 * Landing Page - Hero, features, and CTA.
 */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Brain,
  Video,
  BarChart3,
  Target,
  Mic,
  Eye,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Questions',
    description: 'Dynamic questions that adapt to your skill level and responses in real time.',
  },
  {
    icon: Video,
    title: 'Live Video Interview',
    description: 'WebRTC-powered video interviews with real-time AI analysis.',
  },
  {
    icon: BarChart3,
    title: 'Detailed Analytics',
    description: 'Comprehensive scoring across technical, communication, and confidence metrics.',
  },
  {
    icon: Target,
    title: 'STAR Detection',
    description: 'AI-powered STAR format analysis for behavioral interview responses.',
  },
  {
    icon: Mic,
    title: 'Speech Analysis',
    description: 'WPM, filler words, vocabulary richness, and sentiment analysis.',
  },
  {
    icon: Eye,
    title: 'Computer Vision',
    description: 'Eye contact, posture, and body language analysis using MediaPipe.',
  },
];

const companies = ['FAANG', 'Service Company', 'Startup', 'HR Round', 'Technical Deep Dive'];

export default function LandingPage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent" />

        <div className="relative container max-w-7xl py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-6 max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300">
              <Sparkles className="h-3.5 w-3.5 mr-2" />
              AI-Powered Mock Interviews
            </div>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Master Your Next Interview with{' '}
              <span className="gradient-text">IntervueX</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Practice with AI that simulates real interviews at top companies.
              Get scored on technical skills, communication, confidence, and behavior.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link to="/register">
                <Button variant="gradient" size="xl">
                  Start Free Interview
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline" size="xl">
                  View Pricing
                </Button>
              </Link>
            </div>

            {/* Company templates preview */}
            <div className="flex flex-wrap justify-center gap-2 pt-6">
              {companies.map((c) => (
                <span
                  key={c}
                  className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-muted-foreground"
                >
                  {c}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container max-w-7xl py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold mb-4">
            Hybrid AI Evaluation System
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Powered by LLM, Transformer NLP, Computer Vision, and a custom scoring engine.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="glass hover:border-violet-500/30 transition-all duration-300 h-full">
                <CardContent className="pt-6">
                  <feature.icon className="h-10 w-10 text-violet-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="container max-w-7xl py-20 border-t border-border/40">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8">
          {[
            { step: '01', title: 'Choose Template', desc: 'Pick company type and role' },
            { step: '02', title: 'Start Interview', desc: 'AI conducts live interview' },
            { step: '03', title: 'Get Scored', desc: 'Receive detailed analytics' },
            { step: '04', title: 'Improve', desc: 'Follow AI improvement plan' },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="text-4xl font-bold gradient-text mb-3">{item.step}</div>
              <h3 className="font-semibold mb-1">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container max-w-7xl py-20 border-t border-border/40">
        <div className="glass rounded-2xl p-12 text-center">
          <Zap className="h-12 w-12 text-violet-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-4">Ready to Ace Your Interview?</h2>
          <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
            Join thousands of candidates who improved their interview performance with IntervueX.
          </p>
          <Link to="/register">
            <Button variant="gradient" size="xl">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
