export type Client =
  | "Betly WV"
  | "Ember NJ"
  | "Free to Play PA"
  | "Desert Diamond"
  | "Other"
  | "";

export interface BriefInput {
  stakeholder: string;
  taskName: string;
  objective: string;
  deliverables: string;
  owners?: string;
  dueDate?: string;
  client?: Client;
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
