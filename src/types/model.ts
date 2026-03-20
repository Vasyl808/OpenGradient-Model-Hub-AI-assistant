export interface OGModel {
  author: string;
  name: string;
  slug: string;
  taskName: string;
  tags: string[];
  likeCount: number;
  downloadCount: number;
  isPrivate: boolean;
  description: string;
  ipfsCid?: string;
  onnxMetadata?: any;
}

export interface OGModelRaw {
  authorUsername: string;
  name: string;
  taskName?: string;
  tags?: Array<{ name: string }>;
  likeCount?: number;
  downloadCount?: number;
  isPrivate?: boolean;
  description?: string;
}

export interface OGApiResponse {
  models: OGModelRaw[];
  totalCount: number;
}

export interface SearchResult {
  model: OGModel | null;
  candidates: OGModel[];
  error?: string;
  source: 'exact' | 'fuzzy' | 'url' | 'not_found';
}

export interface AIExplanation {
  overview: string;
  useCases: string[];
  keyMetrics: Array<{ name: string; description: string }>;
  howToUse: string[];
  limitations: string;
  technicalDetails: string;
  pythonCodeSnippet: string;
  codeExplanation?: string;
}

export type SearchMode = 'name' | 'url';
