import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  BarChart, Bar, ComposedChart
} from 'recharts';
import { DataPoint, ClusterResult, PredictionPoint, CorrelationResult } from '../types';

// ----- 1. Graph View -----
export const GraphView: React.FC<{ data: DataPoint[] }> = ({ data }) => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4">📊 데이터 테이블</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50">
              <tr>
                <th className="px-6 py-3">연도</th>
                <th className="px-6 py-3">외국인 체류자 수 (명)</th>
                <th className="px-6 py-3">외국인 범죄 건수 (건)</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.year} className="bg-white border-b hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{row.year}</td>
                  <td className="px-6 py-4">{row.residents.toLocaleString()}</td>
                  <td className="px-6 py-4">{row.crimes.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80">
          <h3 className="text-sm font-semibold text-slate-500 mb-4">체류자 추이 (Line)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip formatter={(value: number) => value.toLocaleString()} />
              <Legend />
              <Line type="monotone" dataKey="residents" name="체류자 수" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-80">
          <h3 className="text-sm font-semibold text-slate-500 mb-4">범죄 건수 추이 (Bar)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip formatter={(value: number) => value.toLocaleString()} />
              <Legend />
              <Bar dataKey="crimes" name="범죄 건수" fill="#ef4444" barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-96">
        <h3 className="text-sm font-semibold text-slate-500 mb-4">체류자 vs 범죄 비교 (2축 그래프)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="year" />
            <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" />
            <YAxis yAxisId="right" orientation="right" stroke="#ef4444" />
            <Tooltip formatter={(value: number) => value.toLocaleString()} />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="residents" name="체류자 수" stroke="#3b82f6" strokeWidth={3} />
            <Bar yAxisId="right" dataKey="crimes" name="범죄 건수" fill="#ef4444" opacity={0.6} barSize={40} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ----- 2. Correlation View -----
export const CorrelationView: React.FC<{ result: CorrelationResult }> = ({ result }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl shadow-sm border border-slate-200 h-full animate-fade-in">
      <div className="text-6xl font-black text-indigo-600 mb-4">{result.coefficient.toFixed(3)}</div>
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Pearson 상관계수</h2>
      <div className="mt-6 space-y-4 text-center max-w-lg">
        <div className="p-4 bg-indigo-50 rounded-lg">
          <span className="block text-sm text-indigo-500 font-bold uppercase tracking-wider">해석</span>
          <span className="text-lg text-indigo-900 font-medium">{result.interpretation}</span>
        </div>
        <div className="p-4 bg-emerald-50 rounded-lg">
          <span className="block text-sm text-emerald-500 font-bold uppercase tracking-wider">추세</span>
          <span className="text-lg text-emerald-900 font-medium">{result.trend}</span>
        </div>
      </div>
    </div>
  );
};

// ----- 3. Clustering View -----
export const ClusteringView: React.FC<{ clusters: ClusterResult[] }> = ({ clusters }) => {
  const colors = ['bg-blue-100 border-blue-300 text-blue-800', 'bg-yellow-100 border-yellow-300 text-yellow-800', 'bg-red-100 border-red-300 text-red-800'];

  return (
    <div className="space-y-6 animate-fade-in">
      <h3 className="text-xl font-bold text-slate-800">K-means 군집 분석 (K=3)</h3>
      <p className="text-slate-600">체류자 규모와 범죄 발생 빈도를 기준으로 2020~2024년을 3가지 특성 그룹으로 분류했습니다.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {clusters.map((cluster, idx) => (
          <div key={idx} className={`p-6 rounded-xl border-2 ${colors[idx % 3]} shadow-sm transition-transform hover:scale-105`}>
            <div className="text-4xl font-bold mb-2">Group {idx + 1}</div>
            <div className="text-lg font-bold mb-4">{cluster.label}</div>
            <div className="mb-4">
              <span className="text-xs uppercase tracking-wider opacity-70">포함 연도</span>
              <div className="flex gap-2 mt-1 flex-wrap">
                {cluster.years.map(y => (
                  <span key={y} className="px-3 py-1 bg-white bg-opacity-50 rounded-full font-bold shadow-sm">
                    {y}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">
              {cluster.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

// ----- 4. Prediction View -----
export const PredictionView: React.FC<{ history: DataPoint[], predictions: PredictionPoint[] }> = ({ history, predictions }) => {
  const combinedData = [
    ...history.map(d => ({ ...d, isPrediction: false })),
    ...predictions
  ];

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r shadow-sm">
        <p className="text-blue-800 font-medium">
          ℹ️ 최근 5년(2020-2024)의 데이터를 기반으로 한 선형 회귀(Linear Regression) 예측 모델입니다.
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-96">
        <h3 className="text-lg font-bold text-slate-800 mb-4">2025~2026 미래 예측 시각화</h3>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={combinedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis yAxisId="left" orientation="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            {/* Historical Lines */}
            <Line yAxisId="left" type="monotone" dataKey="residents" name="체류자 (실제)" stroke="#3b82f6" strokeWidth={2} dot={{r:4}} />
            <Line yAxisId="right" type="monotone" dataKey="crimes" name="범죄 (실제)" stroke="#ef4444" strokeWidth={2} dot={{r:4}} />
            {/* Prediction Lines (Dashed) */}
            <Line yAxisId="left" type="monotone" dataKey="residents" name="체류자 (예측)" stroke="#93c5fd" strokeDasharray="5 5" strokeWidth={2} connectNulls />
            <Line yAxisId="right" type="monotone" dataKey="crimes" name="범죄 (예측)" stroke="#fca5a5" strokeDasharray="5 5" strokeWidth={2} connectNulls />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4">예측 결과표</h3>
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="bg-slate-50 text-slate-700 uppercase">
             <tr>
                <th className="px-6 py-3">연도</th>
                <th className="px-6 py-3">예상 체류자 수</th>
                <th className="px-6 py-3">예상 범죄 건수</th>
                <th className="px-6 py-3">비고</th>
              </tr>
          </thead>
          <tbody>
            {predictions.map(p => (
               <tr key={p.year} className="border-b bg-blue-50/30">
                  <td className="px-6 py-4 font-bold">{p.year}</td>
                  <td className="px-6 py-4 font-bold text-blue-700">{p.residents.toLocaleString()}</td>
                  <td className="px-6 py-4 font-bold text-red-700">{p.crimes.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-500">예측치</td>
               </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
