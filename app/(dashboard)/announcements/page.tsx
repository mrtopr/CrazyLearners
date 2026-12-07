import { Metadata } from 'next';
import AnnouncementsPage from './AnnouncementsClient';

export const metadata: Metadata = {
  title: 'JEE & NEET Official Notices 2026 — NTA & CBSE',
  description: 'Stay updated with the latest NTA announcements, JEE Main registration dates, NEET UG updates and CBSE board notices. Live exam news and official bulletins.',
  keywords: ['NTA news', 'JEE Main 2026 updates', 'NEET UG latest news', 'CBSE notices', 'exam dates', 'official announcements'],
};

export default function Page() {
  return <AnnouncementsPage />;
}
