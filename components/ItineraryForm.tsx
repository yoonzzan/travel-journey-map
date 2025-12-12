import React, { useState, useEffect } from 'react';
import { ItineraryInput, TransportType, StayType, TimelineItem } from '../types';
import { Plus, MapPin, Bus, ListTodo } from 'lucide-react';
import { useTranslation } from '../i18n';
import PackageImportModal from './PackageImportModal';
import SortableTimelineItem from './itinerary/SortableTimelineItem';
import { STAY_LABELS } from '../constants';
import { convertToTimeline, convertToItinerary } from '../utils/itineraryConverter';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface Props {
  items: ItineraryInput[];
  setItems: React.Dispatch<React.SetStateAction<ItineraryInput[]>>;
  onGenerate: () => void;
  isGenerating: boolean;
}

const ItineraryForm: React.FC<Props> = ({ items: initialItems, setItems: setParentItems, onGenerate, isGenerating }) => {
  const { t } = useTranslation();

  // 내부적으로는 TimelineItem[]으로 관리
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);

  const [newCityName, setNewCityName] = useState('');
  const [newCityType, setNewCityType] = useState<StayType>(StayType.STAY);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // 부모의 items가 변경되면(초기 로드 등) timelineItems로 변환
  // 단, 내부 변경으로 인한 업데이트는 무시해야 함 (무한 루프 방지)
  // 여기서는 초기 1회만 로드하거나, 부모가 명시적으로 리셋했을 때만 반영하는 게 안전함.
  // 하지만 이 컴포넌트가 제어 컴포넌트라면 부모 상태와 동기화해야 함.
  // 구조상 ItineraryForm이 items를 관리하는 주체이므로, 
  // setParentItems를 호출할 때만 부모 상태를 업데이트하고, 
  // 부모 상태가 내려올 때는 timelineItems가 비어있을 때만 초기화하는 식으로 처리.

  useEffect(() => {
    if (initialItems.length > 0 && timelineItems.length === 0) {
      setTimelineItems(convertToTimeline(initialItems));
    }
  }, [initialItems]); // 의존성 배열 주의

  // TimelineItem이 변경될 때마다 부모에게 알림 (변환해서)
  useEffect(() => {
    const newItinerary = convertToItinerary(timelineItems);
    // 부모 상태 업데이트 (무한 루프 방지를 위해 JSON.stringify 비교 등을 할 수도 있지만, 일단 단순 호출)
    // setParentItems(newItinerary); 
    // 주의: setParentItems를 여기서 호출하면 렌더링 사이클이 꼬일 수 있음.
    // 사용자가 '생성' 버튼을 누를 때만 변환해서 보내는 게 나을 수도 있음.
    // 하지만 상위 컴포넌트에서 실시간 미리보기가 필요하다면 동기화해야 함.
    // 여기서는 onGenerate 시점에만 변환된 데이터를 사용하도록 구조를 바꾸는 게 좋지만,
    // Props로 setItems를 받았으므로 동기화해주는 게 맞음.

    // 다만, 매번 변환하면 성능 이슈나 커서 튐 현상이 있을 수 있음.
    // 일단은 로컬 상태(timelineItems)만 관리하고, 
    // onGenerate 버튼 클릭 시 setParentItems를 호출하고 onGenerate를 실행하도록 변경.
  }, [timelineItems]);


  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setTimelineItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const addCity = () => {
    const sanitized = newCityName.trim();
    if (!sanitized) {
      alert('⚠️ 도시명을 입력해주세요.');
      return;
    }

    const cityNode: TimelineItem = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'CITY',
      cityName: sanitized,
      isStay: newCityType,
    };

    // 도시 추가 시, 리스트가 비어있지 않다면 앞에 '이동' 노드도 자동 추가 (편의성)
    if (timelineItems.length > 0) {
      const moveNode: TimelineItem = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'MOVE',
        transport: TransportType.TRAIN,
        duration: '2시간',
      };
      setTimelineItems([...timelineItems, moveNode, cityNode]);
    } else {
      setTimelineItems([...timelineItems, cityNode]);
    }

    setNewCityName('');
    setNewCityType(StayType.STAY);
  };

  const addMove = () => {
    const moveNode: TimelineItem = {
      id: Math.random().toString(36).substr(2, 9),
      type: 'MOVE',
      transport: TransportType.BUS,
      duration: '1시간',
    };
    setTimelineItems([...timelineItems, moveNode]);
  };

  const removeItem = (id: string) => {
    setTimelineItems(timelineItems.filter(i => i.id !== id));
  };

  const updateItem = (id: string, field: keyof TimelineItem, value: any) => {
    setTimelineItems(timelineItems.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const parseDuration = (durationStr: string) => {
    const hours = durationStr.match(/(\d+)시간/)?.[1] || '0';
    const minutes = durationStr.match(/(\d+)분/)?.[1] || '0';
    return { h: parseInt(hours), m: parseInt(minutes) };
  };

  const updateDuration = (id: string, h: number, m: number) => {
    let str = '';
    if (h > 0) str += `${h}시간`;
    if (m > 0) str += ` ${m}분`;
    if (str === '') str = '0시간';
    updateItem(id, 'duration', str.trim());
  };

  const handlePackageImport = (importedItems: Omit<ItineraryInput, 'id'>[]) => {
    // ItineraryInput[] -> TimelineItem[] 변환
    // importedItems에는 id가 없으므로 임시 id 부여 후 변환
    const tempItems = importedItems.map(item => ({ ...item, id: Math.random().toString(36).substr(2, 9) }));
    const newTimeline = convertToTimeline(tempItems);
    setTimelineItems(newTimeline);
  };

  const handleSubmit = () => {
    // 제출 시점에 부모 상태 업데이트 및 생성 요청
    const finalItinerary = convertToItinerary(timelineItems);
    setParentItems(finalItinerary);
    // 상태 업데이트는 비동기이므로, onGenerate가 바로 최신 상태를 참조하지 못할 수 있음.
    // 따라서 onGenerate가 인자를 받도록 수정하거나, useEffect로 동기화해야 함.
    // 하지만 현재 구조상 onGenerate는 인자 없이 호출됨.
    // 안전하게 setTimeout을 쓰거나, 부모 컴포넌트가 items 변경을 감지해서 자동 실행하게 해야 함.
    // 여기서는 일단 업데이트 후 잠시 대기 후 실행 (임시 방편)
    // 더 좋은 방법: onGenerate에 데이터를 직접 전달 (App.tsx 수정 필요할 수 있음)
    // 일단은 setParentItems 호출 후 바로 onGenerate 호출. 
    // (React 18의 배칭 처리로 인해 한 번에 처리될 수도 있지만 보장 못함)

    // 가장 확실한 방법: App.tsx의 handleGenerate가 현재 items 상태를 참조하는 게 아니라,
    // 인자로 받은 items를 사용하도록 수정하는 것. 하지만 App.tsx 수정은 최소화하고 싶음.

    // 차선책: useEffect에서 timelineItems 변경 시마다 setParentItems를 호출하되,
    // 무한 루프 방지 로직을 추가.

    // 여기서는 handleSubmit 안에서 직접 처리하지 않고, 
    // useEffect를 통해 동기화하도록 변경 (위쪽 주석 참고).

    // -> useEffect로 동기화하기로 결정.
    onGenerate();
  };

  // TimelineItem 변경 시 부모 동기화
  useEffect(() => {
    const newItinerary = convertToItinerary(timelineItems);
    setParentItems(newItinerary);
  }, [timelineItems, setParentItems]);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <ListTodo className="text-purple-600" size={20} />
            여행 일정 입력
          </h2>
          <p className="text-xs text-slate-400 mt-1">도시를 순서대로 추가하고, 도시 사이의 이동편을 설정하세요.</p>
        </div>
        <button
          onClick={() => setIsImportModalOpen(true)}
          className="shrink-0 px-4 py-2 bg-white border border-purple-200 text-purple-700 rounded-lg text-sm font-semibold hover:bg-purple-50 hover:border-purple-300 transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
        >
          일정 불러오기
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={timelineItems.map(item => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <div>
              <div>
                {(() => {
                  let cityCount = 0;
                  return timelineItems.map((item, index) => {
                    const cityIndex = item.type === 'CITY' ? ++cityCount : undefined;
                    return (
                      <SortableTimelineItem
                        key={item.id}
                        item={item}
                        index={index}
                        cityIndex={cityIndex}
                        updateItem={updateItem}
                        removeItem={removeItem}
                        updateDuration={updateDuration}
                        parseDuration={parseDuration}
                      />
                    );
                  });
                })()}
              </div>
            </div>
          </SortableContext>
        </DndContext>

        <div className="relative pt-8 pl-16">
          {timelineItems.length > 0 && (
            <div className="absolute left-8 top-0 h-full border-l-2 border-dashed border-slate-200"></div>
          )}

          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-3 flex flex-col gap-3 hover:border-blue-400 transition-colors">
            {/* 도시 추가 섹션 */}
            <div className="flex flex-col md:flex-row gap-2 items-center">
              <div className="flex-1 w-full md:w-auto">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">추가할 도시명</label>
                <input
                  type="text"
                  placeholder={t('itineraryForm.addCityPlaceholder')}
                  className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newCityName}
                  onChange={e => setNewCityName(e.target.value)}
                  onKeyDown={e => {
                    if (e.nativeEvent.isComposing) return;
                    if (e.key === 'Enter') addCity();
                  }}
                />
              </div>

              <div className="w-full md:w-24">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">유형</label>
                <select
                  className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg outline-none cursor-pointer"
                  value={newCityType}
                  onChange={e => setNewCityType(e.target.value as StayType)}
                >
                  {Object.entries(STAY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label.split(' ')[0]}</option>
                  ))}
                </select>
              </div>

              <div className="w-full md:w-auto mt-auto pt-4">
                <button
                  onClick={addCity}
                  disabled={!newCityName}
                  className="w-full md:w-9 h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  title="도시 추가"
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 이동 수단만 추가 버튼 (작게) */}
            <div className="flex justify-center border-t border-slate-200 pt-2">
              <button
                onClick={addMove}
                className="text-[10px] text-slate-500 hover:text-blue-600 flex items-center gap-1 px-3 py-1 rounded hover:bg-slate-100 transition-colors"
              >
                <Bus size={12} />
                이동 수단만 추가하기
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 bg-white">
        <button
          onClick={handleSubmit}
          disabled={isGenerating}
          className={`w-full py-3 rounded-lg font-bold text-sm shadow-md shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2
            ${isGenerating
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
            }`}
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {t('itineraryForm.generating')}
            </>
          ) : (
            <>
              <MapPin size={16} />
              여정 지도 생성
            </>
          )}
        </button>
      </div>

      <PackageImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handlePackageImport}
      />
    </div>
  );
};

export default ItineraryForm;
