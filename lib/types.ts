import { StyleKey } from "./data/styleMeta";
import { Stage } from "./data/grades";

export interface Teacher {
  id: string;
  name: string;
  email: string;
  school_name: string | null;
  phone: string | null;
  created_at: string;
}

export interface Student {
  id: string;
  teacher_id: string;
  class_id: string | null;
  name: string;
  grade: string;
  stage: Stage;
  v_score: number;
  a_score: number;
  r_score: number;
  k_score: number;
  dominant_styles: StyleKey[];
  pct: number;
  answered_count: number;
  status: string;
  created_at: string;
}

export interface SchoolClass {
  id: string;
  teacher_id: string;
  name: string;
  stage: Stage;
  grade: string;
  subject: string;
  created_at: string;
}
