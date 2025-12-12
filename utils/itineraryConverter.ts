import { ItineraryInput, TimelineItem, TransportType, StayType } from '../types';

// 1. ItineraryInput[] -> TimelineItem[] (초기 로드용)
export const convertToTimeline = (inputs: ItineraryInput[]): TimelineItem[] => {
    const timeline: TimelineItem[] = [];

    inputs.forEach((input) => {
        // 1. 이동 수단 추가 (첫 번째 도시가 아니고, 이동 정보가 있는 경우)
        // 기존 구조상 'transport'는 '이 도시로 오는' 이동수단이었을 수도 있고 '이 도시에서 나가는' 것일 수도 있음.
        // 보통 ItineraryInput 구조는 [도시1, (이동), 도시2] 에서 '도시2'에 '이동' 정보가 붙어있는 경우가 많음.
        // 여기서는 input.transport가 "이 도시로 오기 위한 이동수단"이라고 가정하고, 도시 앞에 추가함.
        // 단, 첫 번째 도시는 이동수단이 없을 수 있음.

        // 하지만 ItineraryForm 로직을 보면, 첫 번째 아이템은 이동수단을 렌더링하지 않았음.
        // 즉, index > 0 일 때만 이동수단을 앞에 붙여주면 됨.

        // 여기서는 단순히 input 데이터를 기반으로 CITY 노드를 만들고, 
        // 만약 transport 정보가 유의미하다면(첫번째가 아니면) 그 앞에 MOVE 노드를 추가하는 방식을 씀.

        // *주의*: 기존 데이터에 id가 있지만, 분리되면서 새로운 id가 필요할 수 있음.

        // 도시 노드
        const cityNode: TimelineItem = {
            id: input.id, // 도시 ID 유지
            type: 'CITY',
            cityName: input.cityName,
            isStay: input.isStay,
        };

        // 이동 노드 (이 도시로 오는 이동편)
        // 기존 로직: !isFirst 일 때 렌더링했음.
        // 따라서 변환 시에도 앞쪽에 붙여야 함.
        // 하지만 '첫 번째 요소'인지 여부는 여기서 알 수 없으므로, 호출하는 쪽에서 처리하거나
        // 일단 다 변환하고 나중에 정제해야 함.
        // 여기서는 input에 transport 정보가 있으면 무조건 MOVE 노드를 생성하되,
        // 리스트 재구성 시 첫 번째 MOVE는 제거하는 식으로 관리하는 게 나을 수 있음.

        // 편의상: TimelineItem[]으로 변환할 때, 
        // [City1, Move1-2, City2, Move2-3, City3] 형태로 만듦.
        // 기존 ItineraryInput은 {cityName, transport(이전에서 오는거), duration} 형태였음.

        const moveNode: TimelineItem = {
            id: `move-${input.id}`, // 임시 ID
            type: 'MOVE',
            transport: input.transport || TransportType.TRAIN,
            duration: input.duration || '0시간 0분',
        };

        timeline.push(moveNode);
        timeline.push(cityNode);
    });

    // 첫 번째 아이템이 MOVE라면 제거 (출발지에는 이동수단이 없으므로)
    if (timeline.length > 0 && timeline[0].type === 'MOVE') {
        timeline.shift();
    }

    return timeline;
};

// 2. TimelineItem[] -> ItineraryInput[] (API 제출용)
export const convertToItinerary = (timeline: TimelineItem[]): ItineraryInput[] => {
    const result: ItineraryInput[] = [];

    // 순차적으로 처리하면서 [City, Move, City] 패턴을 [City, City(with Move info)] 형태로 합침.
    // 로직:
    // 1. City를 만나면 새로운 ItineraryInput 생성.
    // 2. 그 앞에 Move가 있었다면, 그 Move 정보를 이 City의 transport 정보로 설정.

    let lastMove: TimelineItem | null = null;

    timeline.forEach((item) => {
        if (item.type === 'MOVE') {
            lastMove = item;
        } else if (item.type === 'CITY') {
            const input: ItineraryInput = {
                id: item.id,
                cityName: item.cityName || '',
                isStay: item.isStay || StayType.STAY,
                // 이전 이동수단 정보 적용
                transport: lastMove?.transport || TransportType.TRAIN,
                duration: lastMove?.duration || '0시간 0분',
            };

            result.push(input);
            lastMove = null; // 소비했으므로 초기화
        }
    });

    // 만약 마지막에 Move만 남았다면? -> 무시됨 (도착 도시가 없으므로)

    // 첫 번째 도시는 이동수단이 없어야 함 (또는 기본값)
    if (result.length > 0) {
        // 첫 번째 요소의 transport/duration은 의미가 없거나 기본값이어야 함.
        // API 스펙에 따라 다를 수 있지만 보통 출발지는 이동편이 없음.
    }

    return result;
};
