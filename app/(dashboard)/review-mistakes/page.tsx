import { ReviewMistakesClient } from './ReviewMistakesClient';

export const metadata = {
  title: 'Mistake Vault | CrazyLearners',
  description: 'Review wrong and skipped questions, then retest them to improve faster.',
};

export default function ReviewMistakesPage() {
  return <ReviewMistakesClient />;
}
