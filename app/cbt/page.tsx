import type { Metadata } from 'next';
import CBTClient from './CBTClient';

export const metadata: Metadata = {
  title: 'NTA CBT Mock Test Simulator',
  description: 'Practice JEE Main, JEE Advanced, and NEET UG in an authentic NTA Computer-Based Test interface: full official shift papers, a curated quick-sprint practice bank, and decision-fatigue analytics.',
};

export default function CBTPage() {
  return <CBTClient />;
}
