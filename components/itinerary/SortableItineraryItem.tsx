import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, GripVertical, Trash2 } from 'lucide-react';
import { ItineraryInput, StayType } from '../../types';
import { TRANSPORT_LABELS, STAY_LABELS } from '../../constants';

interface SortableItemProps {
    item: ItineraryInput;
    index: number;
    isFirst: boolean;
    updateItem: (id: string, field: keyof ItineraryInput, value: any) => void;
    removeItem: (id: string) => void;
    updateDuration: (id: string, h: number, m: number) => void;
    parseDuration: (str: string) => { h: number; m: number };
}

const SortableItineraryItem: React.FC<SortableItemProps> = ({
    item,
    index,
    isFirst,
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

    const durationObj = parseDuration(item.duration);

    return (
        <div ref={setNodeRef} style={style} className={isDragging ? 'opacity-50' : ''}>
            {/* Connector Line & Transport Input (Only shown BEFORE the item if it's NOT the first one) */}
            {!isFirst && (
                <div className="pl-6 py-3 relative group">
                    {/* Vertical Line */}
                    <div className="absolute left-[1.75rem] top-0 bottom-0 w-0.5 bg-slate-200 group-hover:bg-blue-200 transition-colors"></div>

                    {/* Travel Input Card */}
                    <div className="relative ml-6 bg-white border border-slate-200 rounded-lg p-2 shadow-sm hover:shadow-md hover:border-blue-300 transition-all z-10">
                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-3 h-0.5 bg-blue-200"></div>
                        <div className="absolute -left-[23px] top-1/2 -translate-y-1/2 bg-slate-50 text-slate-400 p-0.5 rounded-full border border-slate-200 z-10">
                            <ArrowDown size={12} />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 items-center">
                            {/* Transport Selector */}
                            <div className="flex-1 w-full sm:w-auto">
                                <label className="text-[9px] font-bold text-slate-400 uppercase mb-0.5 block">이동 수단</label>
                                <select
                                    className="w-full text-xs p-1 bg-slate-50 border border-slate-200 rounded outline-none focus:border-blue-400 cursor-pointer"
                                    value={item.transport}
                                    onChange={(e) => updateItem(item.id, 'transport', e.target.value)}
                                >
                                    {Object.entries(TRANSPORT_LABELS).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Duration Input (Hours/Minutes) */}
                            <div className="w-full sm:w-auto flex gap-1.5">
                                <div>
                                    <label className="text-[9px] font-bold text-slate-400 uppercase mb-0.5 block">시간</label>
                                    <div className="flex items-center">
                                        <input
                                            type="number"
                                            min="0"
                                            className="w-10 text-xs p-1 bg-slate-50 border border-slate-200 rounded-l outline-none focus:border-blue-400 text-right"
                                            value={durationObj.h}
                                            onChange={(e) => updateDuration(item.id, parseInt(e.target.value) || 0, durationObj.m)}
                                        />
                                        <span className="bg-slate-100 border-y border-r border-slate-200 px-1.5 py-1 text-[10px] text-slate-500 rounded-r">H</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[9px] font-bold text-slate-400 uppercase mb-0.5 block">분</label>
                                    <div className="flex items-center">
                                        <input
                                            type="number"
                                            min="0"
                                            max="59"
                                            className="w-10 text-xs p-1 bg-slate-50 border border-slate-200 rounded-l outline-none focus:border-blue-400 text-right"
                                            value={durationObj.m}
                                            onChange={(e) => updateDuration(item.id, durationObj.h, parseInt(e.target.value) || 0)}
                                        />
                                        <span className="bg-slate-100 border-y border-r border-slate-200 px-1.5 py-1 text-[10px] text-slate-500 rounded-r">M</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* City Node */}
            <div className="flex items-center gap-3 group">
                {/* Index Badge & Drag Handle */}
                <div className="relative z-20 flex items-center justify-center w-8 h-8">
                    <div className={`
            w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm border-2 absolute
            ${isFirst ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 group-hover:border-blue-400'}
          `}>
                        {index + 1}
                    </div>
                    {/* Drag Handle (Hover to show) */}
                    <div
                        {...attributes}
                        {...listeners}
                        className="absolute -left-6 p-1.5 text-slate-300 hover:text-slate-600 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
                        title="순서 변경 (드래그)"
                    >
                        <GripVertical size={16} />
                    </div>
                </div>

                {/* City Card (Editable) */}
                <div className="flex-1 bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between group-hover:border-blue-400 transition-all">
                    <div className="flex-1 mr-3">
                        <div className="flex flex-col gap-1.5">
                            {/* Editable City Name */}
                            <input
                                type="text"
                                className="font-bold text-xs text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none transition-colors w-full"
                                value={item.cityName}
                                onChange={(e) => updateItem(item.id, 'cityName', e.target.value)}
                                placeholder="도시명 입력"
                            />

                            {/* Editable Stay Type */}
                            <div className="flex items-center">
                                <select
                                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase cursor-pointer outline-none border border-transparent hover:border-slate-300 focus:border-blue-300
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
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => removeItem(item.id)}
                        className="text-slate-300 hover:text-red-500 p-1.5 transition-colors rounded-full hover:bg-red-50"
                        title="도시 삭제"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SortableItineraryItem;
