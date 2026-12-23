export type SubjectId = "physics" | "chemistry" | "mathematics" | "science" | "biology" | "social-science" | "english" | "hindi" | "sanskrit" | "information-technology";

export interface QuestionOption {
  id: string;
  content: string;
}

export interface Question {
  id: string;
  exam: string;
  subject: SubjectId | string;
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
  // Optional foundation/board metadata (backward-compatible)
  classLevel?: 9 | 10 | 11 | 12;
  board?: 'CBSE' | 'Bihar' | 'NCERT' | 'Olympiad' | 'NTSE' | string;
  chapterId?: string;
  source?: string;
  solution?: string;
  tags?: string[];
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

export type ExamTrack = "jee" | "neet";

export interface QuestionFilters {
  subject: SubjectId | string;
  exam?: ExamTrack;
  chapter?: string;
  topic?: string;
  year?: number;
  difficulty?: string;
  type?: string;
  search?: string;
  classLevel?: 9 | 10 | 11 | 12;
  board?: string;
  chapterId?: string;
}

export interface QuestionsResponse {
  questions: Question[];
  total: number;
  page: number;
  limit: number;
  pageSize?: number;
  hasMore: boolean;
  applied: QuestionFilters & { page: number; limit: number; pageSize?: number };
}
