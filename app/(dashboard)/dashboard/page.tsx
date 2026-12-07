import type { Metadata } from 'next';
import DashboardClient from './DashboardClient';

export const metadata: Metadata = {
  title: 'Study Desk Dashboard',
  description: 'Your personal JEE, NEET, and Class 9–12 Study Command Center — daily targets, CBT accuracy analytics, bookmarks, and exam countdowns.',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
