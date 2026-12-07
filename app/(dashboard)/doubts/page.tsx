import type { Metadata } from 'next';
import DoubtsClient from './DoubtsClient';

export const metadata: Metadata = {
  title: 'Concept-Linked Doubt Solver',
  description: 'Ask JEE and NEET doubts in Physics, Chemistry, Maths, and Biology with structured breakdowns and linked PYQ practice.',
};

export default function DoubtsPage() {
  return <DoubtsClient />;
}
