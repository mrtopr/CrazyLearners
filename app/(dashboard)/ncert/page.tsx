import { Metadata } from 'next';
import NCERTHub from './NCERTHubClient';

export const metadata: Metadata = {
  title: 'NCERT Books PDF Hub — Class 9, 10, 11 & 12',
  description: 'Free download official NCERT textbooks for JEE and NEET preparation. High-quality PDFs for Physics, Chemistry, Biology, and Mathematics directly from official sources.',
  keywords: ['NCERT Books PDF', 'JEE NCERT', 'NEET NCERT', 'Class 11 Physics NCERT', 'Class 12 Biology NCERT', 'free study material'],
};

export default function Page() {
  return <NCERTHub />;
}
