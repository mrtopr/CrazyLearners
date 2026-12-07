export type SubjectId = "physics" | "chemistry" | "mathematics";

export interface QuestionOption {
  id: string;
  content: string;
}

export interface Question {
  id: string;
  exam: string;
  subject: SubjectId;
  chapter: string;
  chapterGroup: string;
  topic: string;
  year: number;
  paperTitle: string;
  difficulty: "easy" | "medium" | "hard" | string;
  type: "mcq" | "mcqm" | "integer" | string;
  question: string;
  options: QuestionOption[];
  correct: string[];
  explanation: string;
  hasImages: boolean;
  isBonus: boolean;
}

export interface ChapterMeta {
  id: string;
  name: string;
  count: number;
  topics: string[];
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  count: number;
  chapters: ChapterMeta[];
  topicCounts: Record<string, number>;
}

export interface DatasetMeta {
  generatedAt: string;
  source: string;
  sourceUrl: string;
  total: number;
  years: number[];
  difficulties: string[];
  types: string[];
  subjects: SubjectMeta[];
}
