import examCornersJson from '../db/exam-corners.json';
import cbsePapersJson from '../db/cbse-sample-papers.json';

export interface ExamPatternRow {
  label: string;
  value: string;
}

export interface ExamCorner {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  conductingBody: string;
  officialUrl: string;
  officialLabel: string;
  mode: string;
  duration: string;
  pattern: ExamPatternRow[];
  searchTopics: string[];
  internalLinks: { label: string; href: string }[];
  status: string;
}

export interface CbsePaperSubject {
  name: string;
  sqp: string;
  ms: string;
}

export interface CbsePaperClass {
  classLabel: string;
  folder: string;
  subjects: CbsePaperSubject[];
}

const corners = examCornersJson as { exams: ExamCorner[] };
const papers = cbsePapersJson as {
  note: string;
  baseUrl: string;
  classes: CbsePaperClass[];
};

export function getAllExamCorners(): ExamCorner[] {
  return corners.exams;
}

export function getExamCorner(slug: string): ExamCorner | undefined {
  return corners.exams.find((e) => e.slug === slug);
}

export interface CbsePaperSubjectWithUrls extends CbsePaperSubject {
  sqpUrl: string;
  msUrl: string;
}

export interface CbsePaperClassWithUrls {
  classLabel: string;
  folder: string;
  subjects: CbsePaperSubjectWithUrls[];
}

export function getCbseSamplePapers(): {
  note: string;
  classes: CbsePaperClassWithUrls[];
} {
  return {
    note: papers.note,
    classes: papers.classes.map((c) => ({
      ...c,
      subjects: c.subjects.map((s) => ({
        ...s,
        sqpUrl: `${papers.baseUrl}/${c.folder}/${s.sqp}`,
        msUrl: `${papers.baseUrl}/${c.folder}/${s.ms}`,
      })),
    })),
  };
}
