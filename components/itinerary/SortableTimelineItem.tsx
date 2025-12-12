import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, GripVertical, Trash2 } from 'lucide-react';
import { TimelineItem, StayType } from '../../types';
import { TRANSPORT_LABELS, STAY_LABELS } from '../../constants';

interface SortableTimelineItemProps {
    item: TimelineItem;
    index: number;
    cityIndex?: number;
    updateItem: (id: string, field: keyof TimelineItem, value: any) => void;
    removeItem: (id: string) => void;
    updateDuration: (id: string, h: number, m: number) => void;
    parseDuration: (str: string) => { h: number; m: number };
}

const SortableTimelineItem: React.FC<SortableTimelineItemProps> = ({
    item,
    index,
    cityIndex,
    updateItem,
    removeItem,
    updateDuration,
    parseDuration,
}) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : 'auto',
        position: 'relative' as const,
    };

    // --- Render: Move Card ---
    if (item.type === 'MOVE') {
        const durationObj = parseDuration(item.duration || '0시간 0분');

        return (
            <div ref={setNodeRef} style={style} className={`relative pl-12 sm:pl-16 py-2 ${isDragging ? 'opacity-50' : ''}`}>
                {/* Vertical Line (Through) */}
                <div className="absolute left-6 sm:left-8 top-0 bottom-0 w-0.5 bg-slate-200"></div>

                {/* Arrow Icon on Timeline */}
                <div className="absolute left-6 sm:left-8 top-1/2 -translate-y-1/2 -translate-x-1/2 bg-white text-slate-400 p-1 rounded-full border border-slate-200 z-10 shadow-sm">
                    <ArrowDown size={12} />
                </div>

                {/* Move Card Content */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 flex flex-col sm:flex-row gap-2 items-center shadow-sm hover:border-blue-300 transition-all z-10">
                    {/* Drag Handle (Inside Card) */}
                    <div
                        {...attributes}
                        {...listeners}
                        className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 p-1"
                        title="이동"
                    >
                        <GripVertical size={16} />
                    </div>

                    <div className="flex-1 w-full sm:w-auto">
                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">이동 수단</label>
                        <select
                            className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded outline-none focus:border-blue-400 cursor-pointer"
                            value={item.transport}
                            onChange={(e) => updateItem(item.id, 'transport', e.target.value)}
                        >
                            {Object.entries(TRANSPORT_LABELS).map(([key, label]) => (
                                <option key={key} value={key}>{label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="w-full sm:w-auto flex gap-2">
                        <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">시간</label>
                            <div className="flex items-center">
                                <input
                                    type="number"
                                    min="0"
                                    className="w-12 text-xs p-1.5 bg-white border border-slate-200 rounded outline-none focus:border-blue-400 text-center"
                                    value={durationObj.h}
                                    onChange={(e) => updateDuration(item.id, parseInt(e.target.value) || 0, durationObj.m)}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">분</label>
                            <div className="flex items-center">
                                <input
                                    type="number"
                                    min="0"
                                    max="59"
                                    className="w-12 text-xs p-1.5 bg-white border border-slate-200 rounded outline-none focus:border-blue-400 text-center"
                                    value={durationObj.m}
                                    onChange={(e) => updateDuration(item.id, durationObj.h, parseInt(e.target.value) || 0)}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => removeItem(item.id)}
                        className="text-slate-300 hover:text-red-500 p-1.5 transition-colors rounded-full hover:bg-red-50 ml-auto"
                        title="삭제"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>
        );
    }

    // --- Render: City Card ---
    return (
        <div ref={setNodeRef} style={style} className={`relative pl-12 sm:pl-16 py-2 ${isDragging ? 'opacity-50' : ''}`}>
            {/* Vertical Line (Through) */}
            <div className="absolute left-6 sm:left-8 top-0 bottom-0 w-0.5 bg-slate-200"></div>

            {/* Index Badge */}
            <div className="absolute left-6 sm:left-8 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs sm:text-sm font-bold shadow-sm z-10 border-2 border-white">
                {cityIndex}
            </div>

            {/* City Card Content */}
            <div className="flex-1 bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between hover:border-blue-400 transition-all gap-3 z-10">

                <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
                    {/* Drag Handle (Inside Card) */}
                    <div
                        {...attributes}
                        {...listeners}
                        className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 p-1 shrink-0"
                        title="이동"
                    >
                        <GripVertical size={18} />
                    </div>

                    {/* Editable City Name */}
                    <input
                        type="text"
                        className="font-bold text-xs text-slate-800 bg-white border border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none transition-colors w-full shadow-sm"
                        value={item.cityName}
                        onChange={(e) => updateItem(item.id, 'cityName', e.target.value)}
                        placeholder="도시명 입력"
                    />
                </div>

                {/* Right Side: Stay Type & Delete Button */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    {/* Stay Type Selector */}
                    <select
                        className={`text-[10px] font-bold px-2 py-1.5 rounded uppercase cursor-pointer outline-none border border-transparent hover:border-slate-300 focus:border-blue-300
              ${item.isStay === StayType.IN ? 'bg-amber-100 text-amber-700' :
                                item.isStay === StayType.OUT ? 'bg-amber-100 text-amber-700' :
                                    'bg-green-100 text-green-700'}
            `}
                        value={item.isStay}
                        onChange={(e) => updateItem(item.id, 'isStay', e.target.value)}
                    >
                        {Object.entries(STAY_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>

                    <button
                        onClick={() => removeItem(item.id)}
                        className="text-slate-300 hover:text-red-500 p-2 transition-colors rounded-full hover:bg-red-50 shrink-0"
                        title="도시 삭제"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SortableTimelineItem;
