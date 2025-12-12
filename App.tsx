import React, { useState } from 'react';
import { ItineraryInput, GeocodedCity } from './types';
import ItineraryForm from './components/ItineraryForm';
import SchematicMap from './components/SchematicMap';
import { processItineraryWithGemini } from './services/geminiService';
import { Code2, Map as MapIcon, Globe2, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [items, setItems] = useState<ItineraryInput[]>([]);
  const [generatedData, setGeneratedData] = useState<GeocodedCity[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'map' | 'json'>('map');

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await processItineraryWithGemini(items);
      setGeneratedData(result.itinerary);
    } catch (err: any) {
      setError(err.message || "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* 하나투어 로고 */}
            <div className="h-14 w-auto flex items-center justify-center overflow-hidden">
              <img
                src="/hanatour-logo.png"
                alt="하나투어"
                className="h-full w-auto"
                style={{
                  objectFit: 'contain',
                  transform: 'scale(1.8)',
                  transformOrigin: 'center'
                }}
              />
            </div>
            {/* 구분선 */}
            <div className="h-12 w-px bg-slate-300"></div>
            {/* 서비스명 */}
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">하나 루트맵</h1>
              <p className="text-xs text-slate-500">Hana RouteMap · AI 여행 경로 시각화</p>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="bg-gradient-to-r from-purple-100 to-cyan-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold border border-purple-200">
              Powered by Gemini 2.5
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)]">

          {/* Left Column: Form */}
          <div className="lg:col-span-4 h-full min-h-0">
            <ItineraryForm
              items={items}
              setItems={setItems}
              onGenerate={handleGenerate}
              isGenerating={loading}
            />
          </div>

          {/* Right Column: Visualization & Data */}
          <div className="lg:col-span-8 h-full flex flex-col min-h-0">
            {/* Tabs */}
            <div className="flex items-center gap-2 mb-4 bg-white p-1 rounded-lg border border-slate-200 w-fit shadow-sm">
              <button
                onClick={() => setActiveTab('map')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'map' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
              >
                <MapIcon size={16} />
                시각적 지도
              </button>
              <button
                onClick={() => setActiveTab('json')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'json' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
              >
                <Code2 size={16} />
                JSON 데이터
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-4 relative overflow-hidden">
              {loading && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur z-20 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                  <p className="text-slate-600 font-medium">Gemini에서 좌표 정보를 받아오는 중...</p>
                  <p className="text-slate-400 text-sm mt-1">{items.length}개 도시의 위도/경도를 계산하고 있습니다</p>
                </div>
              )}

              {error && (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="bg-red-50 p-4 rounded-full text-red-500 mb-4">
                    <AlertCircle size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">생성 실패</h3>
                  <p className="text-slate-500 mt-2 max-w-sm">{error}</p>
                  <button
                    onClick={() => setError(null)}
                    className="mt-6 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    닫기
                  </button>
                </div>
              )}

              {!loading && !error && (
                <>
                  {activeTab === 'map' ? (
                    <SchematicMap data={generatedData || []} />
                  ) : (
                    <div className="h-full overflow-hidden flex flex-col">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">정규화된 응답 데이터</span>
                        {generatedData && (
                          <button
                            onClick={() => navigator.clipboard.writeText(JSON.stringify(generatedData, null, 2))}
                            className="text-xs text-blue-600 hover:underline"
                          >
                            클립보드 복사
                          </button>
                        )}
                      </div>
                      <div className="flex-1 bg-slate-900 rounded-lg overflow-auto custom-scrollbar p-4">
                        <pre className="text-xs font-mono text-green-400 leading-relaxed">
                          {generatedData
                            ? JSON.stringify(generatedData, null, 2)
                            : "// 아직 데이터가 생성되지 않았습니다.\n// 도시를 추가하고 '데이터 및 좌표 생성' 버튼을 눌러 JSON 결과를 확인하세요."
                          }
                        </pre>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;