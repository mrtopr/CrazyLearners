import type { Metadata } from 'next';
import OnboardingClient from './OnboardingClient';

export const metadata: Metadata = {
  title: 'Set up your study desk',
  description:
    'Choose your name, class, exam track, target year and daily study goal so CrazyLearners can personalise your study desk.',
  robots: { index: false, follow: false },
};

export default function OnboardingPage() {
  return <OnboardingClient />;
}
