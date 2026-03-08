export type PagingAlgorithm =
  | "FIFO"
  | "LRU"
  | "OPTIMAL";

export interface PagingStep {
  step: number;
  reference: number;
  frames: (number | null)[];
  fault: boolean;
}

export interface PagingResult {
  steps: PagingStep[];
  pageFaults: number;
  pageHits: number;
}