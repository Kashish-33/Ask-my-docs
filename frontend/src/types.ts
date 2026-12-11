export interface UploadResponse {
  message: string;
  chunks: number;
}

export interface AskResponse {
  question: string;
  answer: string;
  confidence_score: number;
  retries_used: number;
  top_chunks: string[];
}

export interface ChatTurn {
  id: string;
  question: string;
  answer?: string;
  confidence?: number;
  retries?: number;
  chunks?: string[];
  error?: string;
}

export interface UploadedDocument {
  name: string;
  chunks: number;
}
