import React, { useState } from 'react';
import { X, Search, Loader2, AlertCircle } from 'lucide-react';
import { ItineraryInput } from '../types';
import { parsePackageScheduleWithGemini } from '../services/geminiService';
import { fetchPackageSchedule } from '../services/hanatourService';

interface PackageImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (items: Omit<ItineraryInput, 'id'>[]) => void;
}

export default function PackageImportModal({ isOpen, onClose, onImport }: PackageImportModalProps) {
    const [productCode, setProductCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState<'input' | 'processing'>('input');
    const [statusMessage, setStatusMessage] = useState('');

    React.useEffect(() => {
        if (isOpen) {
            setProductCode('');
            setError(null);
            setStep('input');
            setStatusMessage('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleImport = async () => {
        if (!productCode.trim()) {
            setError('상품 코드를 입력해주세요.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setStep('processing');

        try {
            // 1. 하나투어 일정 데이터 가져오기 (Service 사용)
            setStatusMessage('하나투어에서 일정 정보를 가져오는 중...');

            const scheduleData = await fetchPackageSchedule(productCode);

            // 데이터 구조 확인 및 텍스트 추출
            // MCP 응답 구조에 따라 수정 필요. 여기서는 scheduleData 자체가 텍스트이거나, 
            // 특정 필드에 텍스트가 있다고 가정하고 전체를 문자열로 변환하여 처리
            const scheduleText = JSON.stringify(scheduleData, null, 2);

            // 2. AI 파싱
            setStatusMessage('AI가 일정을 분석하여 도시와 이동 정보를 추출하는 중...');
            const parsedItems = await parsePackageScheduleWithGemini(scheduleText);

            if (parsedItems.length === 0) {
                throw new Error('일정에서 유효한 도시 정보를 찾을 수 없습니다.');
            }

            // 3. 결과 전달
            onImport(parsedItems);
            onClose();

        } catch (err: any) {
            console.error(err);
            setError(err.message || '알 수 없는 오류가 발생했습니다.');
            setStep('input');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        패키지 일정 불러오기
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-100 rounded-full"
                        disabled={isLoading}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    {step === 'input' ? (
                        <div className="space-y-4">
                            <p className="text-sm text-slate-600">
                                하나투어 패키지 상품 코드를 입력하면<br />
                                <span className="font-semibold text-purple-600">AI가 일정을 조회해서 도시와 이동 정보를 입력</span>해줍니다.
                            </p>

                            <div className="relative">
                                <input
                                    type="text"
                                    value={productCode}
                                    onChange={(e) => setProductCode(e.target.value)}
                                    placeholder="예: PKG202501001"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all font-medium text-slate-900 placeholder:text-slate-400"
                                    onKeyDown={(e) => e.key === 'Enter' && handleImport()}
                                    autoFocus
                                />
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            </div>

                            {error && (
                                <div className="flex items-start gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-100">
                                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                    <p>{error}</p>
                                </div>
                            )}

                            <div className="pt-2">
                                <button
                                    onClick={handleImport}
                                    className="w-full bg-[#5D3FD3] hover:bg-[#4B32B0] text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-purple-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
                                >
                                    일정 불러오기
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full animate-pulse"></div>
                                <Loader2 size={48} className="text-[#5D3FD3] animate-spin relative z-10" />
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-slate-900 mb-1">AI 분석 중...</h4>
                                <p className="text-sm text-slate-500">{statusMessage}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
