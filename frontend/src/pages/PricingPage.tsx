/**
 * Pricing Page - Plan comparison with Stripe checkout integration.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import {
  Check,
  Crown,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for getting started with interview prep.',
    features: [
      { text: '2 mock interviews per month', included: true },
      { text: 'AI-powered question generation', included: true },
      { text: 'Basic answer evaluation', included: true },
      { text: 'Performance score & grade', included: true },
      { text: 'Basic improvement tips', included: true },
      { text: 'Speech analysis', included: false },
      { text: 'Body language analysis', included: false },
      { text: 'Detailed analytics dashboard', included: false },
      { text: 'Interview replay', included: false },
      { text: 'Custom company templates', included: false },
      { text: 'STAR format analysis', included: false },
      { text: 'Resume-based questions', included: false },
    ],
    cta: 'Current Plan',
    variant: 'outline' as const,
    popular: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month',
    description: 'Everything you need to ace your interviews.',
    features: [
      { text: 'Unlimited mock interviews', included: true },
      { text: 'AI-powered question generation', included: true },
      { text: 'Advanced answer evaluation', included: true },
      { text: 'Performance score & grade', included: true },
      { text: 'Personalized improvement plans', included: true },
      { text: 'Speech analysis (pace, fillers, clarity)', included: true },
      { text: 'Body language analysis (posture, eye contact)', included: true },
      { text: 'Full analytics dashboard', included: true },
      { text: 'Interview replay with insights', included: true },
      { text: 'Custom company templates', included: true },
      { text: 'STAR format analysis', included: true },
      { text: 'Resume-based question generation', included: true },
    ],
    cta: 'Upgrade to Pro',
    variant: 'gradient' as const,
    popular: true,
  },
];

export default function PricingPage() {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubscribe = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await api.post('/payments/create-checkout-session/', {
        plan: 'pro',
      });
      window.location.href = data.checkout_url;
    } catch (err) {
      console.error('Failed to create checkout session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container max-w-5xl py-16 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4">
        <Badge variant="secondary" className="px-4 py-1">
          <Sparkles className="h-3 w-3 mr-1 inline" />
          Simple Pricing
        </Badge>
        <h1 className="text-4xl md:text-5xl font-bold">
          Choose Your{' '}
          <span className="gradient-text">Interview Prep</span> Plan
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Start free. Upgrade when you're ready for advanced AI coaching,
          analytics, and unlimited practice.
        </p>
      </div>

      {/* Plan Cards */}
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={`glass relative ${
              plan.popular ? 'ring-2 ring-violet-500 shadow-violet-500/20 shadow-lg' : ''
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge variant="default" className="bg-violet-600 text-white px-4">
                  <Star className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
              </div>
            )}
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <div className="mt-4">
                <span className="text-5xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground ml-2">/{plan.period}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center space-x-3">
                    {feature.included ? (
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-gray-600 shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        feature.included ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              {plan.name === 'Free' ? (
                <Button variant="outline" className="w-full" disabled={!user?.is_pro ? false : true}>
                  {user?.is_pro ? 'Downgrade' : 'Current Plan'}
                </Button>
              ) : (
                <Button
                  variant="gradient"
                  className="w-full"
                  size="lg"
                  onClick={handleSubscribe}
                  disabled={isLoading || user?.is_pro}
                >
                  {user?.is_pro ? (
                    <>
                      <Crown className="h-4 w-4 mr-2" />
                      Active
                    </>
                  ) : isLoading ? (
                    'Redirecting...'
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      {plan.cta}
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FAQ Section */}
      <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="text-2xl font-bold text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            {
              q: 'Can I cancel my subscription anytime?',
              a: 'Yes, you can cancel your Pro subscription at any time. You\'ll keep access until the end of your billing period.',
            },
            {
              q: 'What happens when I run out of free interviews?',
              a: 'Your free interview count resets at the start of each month. You can also upgrade to Pro for unlimited interviews.',
            },
            {
              q: 'Is my interview data secure?',
              a: 'Absolutely. All data is encrypted at rest and in transit. We never share your interview data with third parties.',
            },
            {
              q: 'What AI models power the evaluation?',
              a: 'We use a hybrid approach combining GPT-4 for content analysis, NLP models for speech patterns, and computer vision for body language.',
            },
          ].map((faq, i) => (
            <Card key={i} className="glass">
              <CardContent className="pt-6">
                <h3 className="font-medium mb-2">{faq.q}</h3>
                <p className="text-sm text-muted-foreground">{faq.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
