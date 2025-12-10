import React, { useState, useMemo } from 'react';
import { 
  UploadCloud, BarChart2, Activity, GitBranch, 
  TrendingUp, FileText, Lightbulb, AlertCircle 
} from 'lucide-react';
import { DataPoint, AnalysisView, ClusterResult, PredictionPoint, CorrelationResult } from './types';
import { parseCSV, calculateCorrelation, performClustering, predictFuture, sampleCSV } from './utils';
import { GraphView, CorrelationView, ClusteringView, PredictionView } from './components/AnalysisComponents';
import { getSummary, getInsights } from './services/geminiService';
import Markdown from 'react-markdown';

const App: React.FC = () => {
  const [data, setData] = useState<DataPoint[]>([]);
  const [view, setView] = useState<AnalysisView>(AnalysisView.UPLOAD);
  const [geminiResult, setGeminiResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Computed Values
  const correlation = useMemo<CorrelationResult>(() => calculateCorrelation(data), [data]);
  const clusters = useMemo<ClusterResult[]>(() => performClustering(data), [data]);
  const predictions = useMemo<PredictionPoint[]>(() => predictFuture(data), [data]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const parsed = parseCSV(text);
        if (parsed.length > 0) {
          setData(parsed);
          setView(AnalysisView.GRAPH);
        } else {
          alert('유효한 데이터가 없습니다. CSV 형식을 확인해주세요.');
        }
      };
      reader.readAsText(file);
    }
  };

  const loadSampleData = () => {
    const parsed = parseCSV(sampleCSV);
    setData(parsed);
    setView(AnalysisView.GRAPH);
  };

  const handleGeminiAction = async (type: 'SUMMARY' | 'INSIGHTS') => {
    setLoading(true);
    setGeminiResult('');
    setView(type === 'SUMMARY' ? AnalysisView.SUMMARY : AnalysisView.INSIGHTS);
    
    let result = '';
    if (type === 'SUMMARY') {
      result = await getSummary(data);
    } else {
      result = await getInsights(data, correlation.coefficient);
    }
    
    setGeminiResult(result);
    setLoading(false);
  };

  const NavButton = ({ target, icon: Icon, label }: { target: AnalysisView, icon: any, label: string }) => (
    <button
      onClick={() => setView(target)}
      disabled={data.length === 0}
      className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all w-full md:w-auto justify-center
        ${view === target 
          ? 'bg-indigo-600 text-white shadow-md' 
          : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed'
        }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Activity className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">
              Foreigner Trend Analytics KR
            </h1>
          </div>
          {data.length > 0 && (
             <span className="text-sm font-medium px-3 py-1 bg-green-100 text-green-700 rounded-full">
               Data Loaded: {data.length} records (2020-2024)
             </span>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Navigation */}
        <div className="flex flex-wrap gap-3 mb-8">
           <NavButton target={AnalysisView.GRAPH} icon={BarChart2} label="그래프 보기" />
           <NavButton target={AnalysisView.CORRELATION} icon={TrendingUp} label="상관관계 분석" />
           <NavButton target={AnalysisView.CLUSTERING} icon={GitBranch} label="군집 분석" />
           <NavButton target={AnalysisView.PREDICTION} icon={Activity} label="예측하기" />
           
           <div className="w-px h-10 bg-slate-300 mx-2 hidden md:block"></div>
           
           <button
             onClick={() => handleGeminiAction('SUMMARY')}
             disabled={data.length === 0 || loading}
             className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all w-full md:w-auto justify-center
                ${view === AnalysisView.SUMMARY 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 disabled:opacity-50'}
             `}
           >
             <FileText size={18} />
             <span>요약 보기</span>
           </button>

           <button
             onClick={() => handleGeminiAction('INSIGHTS')}
             disabled={data.length === 0 || loading}
             className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all w-full md:w-auto justify-center
                ${view === AnalysisView.INSIGHTS 
                  ? 'bg-purple-600 text-white shadow-md' 
                  : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 disabled:opacity-50'}
             `}
           >
             <Lightbulb size={18} />
             <span>시사점 분석</span>
           </button>
           
           {data.length > 0 && (
            <button 
                onClick={() => { setData([]); setView(AnalysisView.UPLOAD); }}
                className="ml-auto text-sm text-slate-400 hover:text-red-500 underline"
            >
                Reset
            </button>
           )}
        </div>

        {/* Content Area */}
        <div className="min-h-[500px]">
          {view === AnalysisView.UPLOAD && (
            <div className="max-w-2xl mx-auto mt-20 text-center animate-fade-in">
              <div className="bg-white p-10 rounded-2xl shadow-xl border border-slate-100">
                <div className="bg-indigo-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <UploadCloud className="text-indigo-600" size={40} />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">데이터 업로드</h2>
                <p className="text-slate-500 mb-8">
                  2020~2024년 외국인 체류자 및 범죄 데이터가 포함된 CSV 파일을 업로드해주세요.<br/>
                  <span className="text-xs text-slate-400">(Format: year, foreigner_residents, foreigner_crimes)</span>
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition shadow-lg hover:shadow-xl flex items-center justify-center">
                    <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                    CSV 파일 선택
                  </label>
                  <button 
                    onClick={loadSampleData}
                    className="cursor-pointer bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-6 py-3 rounded-lg font-semibold transition shadow-sm flex items-center justify-center"
                  >
                    샘플 데이터 사용
                  </button>
                </div>
              </div>
            </div>
          )}

          {view === AnalysisView.GRAPH && <GraphView data={data} />}
          {view === AnalysisView.CORRELATION && <CorrelationView result={correlation} />}
          {view === AnalysisView.CLUSTERING && <ClusteringView clusters={clusters} />}
          {view === AnalysisView.PREDICTION && <PredictionView history={data} predictions={predictions} />}

          {(view === AnalysisView.SUMMARY || view === AnalysisView.INSIGHTS) && (
            <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg border border-slate-100 animate-fade-in">
              <div className="flex items-center space-x-3 mb-6 border-b pb-4">
                {view === AnalysisView.SUMMARY ? <FileText className="text-emerald-600" size={28}/> : <Lightbulb className="text-purple-600" size={28}/>}
                <h2 className="text-2xl font-bold text-slate-800">
                    {view === AnalysisView.SUMMARY ? 'AI 요약 리포트' : 'AI 시사점 심층 분석'}
                </h2>
              </div>
              
              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                  <p className="text-slate-500 font-medium">Gemini AI가 데이터를 분석 중입니다...</p>
                </div>
              ) : (
                <div className="prose prose-slate max-w-none leading-relaxed text-slate-700">
                  <Markdown>{geminiResult}</Markdown>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="fixed bottom-0 w-full bg-white border-t border-slate-200 py-4 z-40">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-400">
           © 2024 Foreigner Trend Analytics KR. Powered by React, Recharts & Google Gemini.
        </div>
      </footer>
    </div>
  );
};

export default App;
