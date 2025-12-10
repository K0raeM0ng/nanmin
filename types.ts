export interface DataPoint {
  year: number;
  residents: number;
  crimes: number;
}

export interface ClusterResult {
  clusterId: number;
  label: string;
  years: number[];
  description: string;
}

export interface PredictionPoint {
  year: number;
  residents: number;
  crimes: number;
  isPrediction: boolean;
}

export interface CorrelationResult {
  coefficient: number;
  interpretation: string;
  trend: string;
}

export enum AnalysisView {
  UPLOAD = 'UPLOAD',
  GRAPH = 'GRAPH',
  CORRELATION = 'CORRELATION',
  CLUSTERING = 'CLUSTERING',
  PREDICTION = 'PREDICTION',
  SUMMARY = 'SUMMARY',
  INSIGHTS = 'INSIGHTS',
}
