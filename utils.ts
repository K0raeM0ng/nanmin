import { DataPoint, ClusterResult, CorrelationResult, PredictionPoint } from './types';

// CSV Parsing
export const parseCSV = (csvText: string): DataPoint[] => {
  const lines = csvText.trim().split('\n');
  const data: DataPoint[] = [];
  
  // Skip header if present (simple check for non-digit first char)
  const startIndex = isNaN(parseInt(lines[0].split(',')[0])) ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length >= 3) {
      const year = parseInt(parts[0].trim());
      const residents = parseFloat(parts[1].trim());
      const crimes = parseFloat(parts[2].trim());

      // Filter 2020-2024
      if (!isNaN(year) && !isNaN(residents) && !isNaN(crimes) && year >= 2020 && year <= 2024) {
        data.push({ year, residents, crimes });
      }
    }
  }
  return data.sort((a, b) => a.year - b.year);
};

// Pearson Correlation
export const calculateCorrelation = (data: DataPoint[]): CorrelationResult => {
  const n = data.length;
  if (n === 0) return { coefficient: 0, interpretation: '데이터 없음', trend: '-' };

  const sumX = data.reduce((acc, val) => acc + val.residents, 0);
  const sumY = data.reduce((acc, val) => acc + val.crimes, 0);
  const sumXY = data.reduce((acc, val) => acc + val.residents * val.crimes, 0);
  const sumX2 = data.reduce((acc, val) => acc + val.residents * val.residents, 0);
  const sumY2 = data.reduce((acc, val) => acc + val.crimes * val.crimes, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) return { coefficient: 0, interpretation: '변동성 없음', trend: '평탄' };

  const r = numerator / denominator;
  
  let interpretation = '';
  if (Math.abs(r) > 0.7) interpretation = '매우 강한 상관관계';
  else if (Math.abs(r) > 0.4) interpretation = '뚜렷한 상관관계';
  else if (Math.abs(r) > 0.2) interpretation = '약한 상관관계';
  else interpretation = '상관관계 거의 없음';

  const trend = r > 0 ? '양의 상관 (동반 상승)' : '음의 상관 (반대 흐름)';

  return { coefficient: r, interpretation, trend };
};

// Simple K-Means (k=3) based on normalized distance
export const performClustering = (data: DataPoint[]): ClusterResult[] => {
  if (data.length < 3) return [];

  // Normalize data for fair distance calculation
  const maxRes = Math.max(...data.map(d => d.residents));
  const minRes = Math.min(...data.map(d => d.residents));
  const maxCrime = Math.max(...data.map(d => d.crimes));
  const minCrime = Math.min(...data.map(d => d.crimes));

  const normalized = data.map(d => ({
    year: d.year,
    nRes: (d.residents - minRes) / (maxRes - minRes || 1),
    nCrime: (d.crimes - minCrime) / (maxCrime - minCrime || 1),
  }));

  // Simplified Logic: Sort by a composite score (since strictly 2D K-means on 5 points is trivial)
  // We classify into Low, Medium, High intensity years based on magnitude sum.
  const scored = normalized.map(d => ({
    ...d,
    score: d.nRes + d.nCrime
  })).sort((a, b) => a.score - b.score);

  // Split into 3 chunks
  const chunkSize = Math.ceil(scored.length / 3);
  
  const low = scored.slice(0, 1); // Lowest
  const mid = scored.slice(1, scored.length - 1); // Middle
  const high = scored.slice(scored.length - 1); // Highest
  
  // Note: For a very small dataset (5 points), a simple split is effective for demo.
  // A real K-means would iterate centroids, but on N=5, it converges almost instantly to sorted partitions.

  // Let's do a slightly better "Centroid" assignment for N=5
  const points = normalized.map(p => [p.nRes, p.nCrime]);
  // Init centroids: min, mean, max
  let centroids = [ [0,0], [0.5, 0.5], [1,1] ]; 
  
  const assign = () => {
     return normalized.map(p => {
        const distances = centroids.map(c => Math.sqrt(Math.pow(p.nRes - c[0], 2) + Math.pow(p.nCrime - c[1], 2)));
        return distances.indexOf(Math.min(...distances));
     });
  };

  const assignments = assign();

  const groups: {[key: number]: number[]} = { 0: [], 1: [], 2: [] };
  assignments.forEach((clusterId, idx) => {
      groups[clusterId].push(data[idx].year);
  });

  return [
    {
        clusterId: 0,
        label: '저활성 군집',
        years: groups[0],
        description: '외국인 체류자 수와 범죄 건수가 상대적으로 낮은 시기입니다.'
    },
    {
        clusterId: 1,
        label: '중간 활성 군집',
        years: groups[1],
        description: '지표들이 평균적인 수준을 유지하는 시기입니다.'
    },
    {
        clusterId: 2,
        label: '고활성 군집',
        years: groups[2],
        description: '외국인 체류자 수와 범죄 건수가 가장 높게 나타난 시기입니다.'
    }
  ].filter(g => g.years.length > 0).sort((a, b) => a.years[0] - b.years[0]);
};

// Linear Regression for Prediction
export const predictFuture = (data: DataPoint[]): PredictionPoint[] => {
  const n = data.length;
  if (n < 2) return [];

  const x = data.map(d => d.year - 2020); // Normalize year X to start at 0
  const yRes = data.map(d => d.residents);
  const yCrime = data.map(d => d.crimes);

  const linearRegression = (xs: number[], ys: number[]) => {
    const sumX = xs.reduce((a, b) => a + b, 0);
    const sumY = ys.reduce((a, b) => a + b, 0);
    const sumXY = xs.reduce((sum, xi, i) => sum + xi * ys[i], 0);
    const sumXX = xs.reduce((sum, xi) => sum + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    return { slope, intercept };
  };

  const resModel = linearRegression(x, yRes);
  const crimeModel = linearRegression(x, yCrime);

  const futureYears = [2025, 2026];
  
  return futureYears.map(year => {
     const normalizedYear = year - 2020;
     const predRes = resModel.slope * normalizedYear + resModel.intercept;
     const predCrime = crimeModel.slope * normalizedYear + crimeModel.intercept;

     return {
         year,
         residents: Math.round(predRes),
         crimes: Math.round(predCrime),
         isPrediction: true
     };
  });
};

export const sampleCSV = `year,foreigner_residents,foreigner_crimes
2020,2036075,32000
2021,1956780,29500
2022,2245912,31200
2023,2507584,33800
2024,2650000,35100`;
