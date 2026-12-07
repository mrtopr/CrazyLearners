import type { Metadata } from 'next';
import CBTClient from './CBTClient';

export const metadata: Metadata = {
  title: 'NTA CBT Mock Test Simulator',
  description: 'Practice JEE Main, JEE Advanced, and NEET UG past year questions in an authentic NTA Computer-Based Test interface with decision-fatigue analytics.',
};

export default function CBTPage() {
  return <CBTClient />;
}
