import { DatasetMeta, Question } from '@/lib/types';
import { getDatasetMeta, getQuestions } from '@/lib/dataset';
import PyqClient from '@/app/(dashboard)/pyqs/PYQClient';

export const dynamic = 'force-dynamic';

export default async function PyqsPage() {
  const meta = await getDatasetMeta();
  const physicsQuestions = getQuestions('physics');
  const chemistryQuestions = getQuestions('chemistry');
  const mathematicsQuestions = getQuestions('mathematics');

  return (
    <PyqClient
      meta={meta}
      physicsQuestions={physicsQuestions}
      chemistryQuestions={chemistryQuestions}
      mathematicsQuestions={mathematicsQuestions} />
  );
}