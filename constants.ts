import { TransportType, StayType } from './types';

export const TRANSPORT_LABELS: Record<TransportType, string> = {
    [TransportType.AIR]: '항공 (Air)',
    [TransportType.TRAIN]: '기차 (Train)',
    [TransportType.BUS]: '버스 (Bus)',
    [TransportType.SHIP]: '선박 (Ship)',
    [TransportType.WALK]: '도보 (Walk)',
};

export const STAY_LABELS: Record<StayType, string> = {
    [StayType.IN]: '입국 (IN)',
    [StayType.STAY]: '체류 (STAY)',
    [StayType.OUT]: '출국 (OUT)',
};
