export type Urgency = "Low" | "Medium" | "High" | "Urgent" | "";

export const URGENCY_OPTIONS: Urgency[] = ["Low", "Medium", "High", "Urgent"];

export interface BriefInput {
  requestor: string;
  taskName: string;
  objective: string;
  deliverables: string;
  urgency?: Urgency;
  client?: string;
  referenceLinks?: string;
  featuredGames?: string;
  promo?: string;
  scriptAdditions?: string;
  usps?: string;
  tone?: string;
  constraints?: string;
  comments?: string;
  brandGuidelines?: string;
  brandGuidelinesFilename?: string;
}

export interface ClarificationQuestion {
  field: string;
  question: string;
}

export interface ReviewResponse {
  assessment: string;
  questions: ClarificationQuestion[];
}

export interface QuestionAnswer {
  field: string;
  question: string;
  answer: string;
}

export interface GenerateRequest {
  brief: BriefInput;
  answers: QuestionAnswer[];
}
