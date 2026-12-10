import type { Metadata } from 'next';
import CBTClient from './CBTClient';

export const metadata: Metadata = {
  title: 'NTA CBT Mock Test Simulator',
  description: 'Practice in an authentic NTA-style CBT flow: choose a full official shift paper or a subject sprint, read the guidelines, attempt with palette and timer, then get a deep analysis report — every attempt is saved to your local test history.',
};

export default function CBTPage() {
  return <CBTClient />;
}
