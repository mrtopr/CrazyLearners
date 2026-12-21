import { NotebooksClient } from './NotebooksClient';

export const metadata = {
  title: 'Notebooks | CrazyLearners',
  description: 'Your bookmarked questions and mistakes in one place.',
};

export default function NotebooksPage() {
  return <NotebooksClient />;
}