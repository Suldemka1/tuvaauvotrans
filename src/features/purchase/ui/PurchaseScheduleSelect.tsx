import { FC } from 'react';
import { ScheduleSelect, ScheduleItem } from '@/shared/ui/ScheduleSelect';

interface PurchaseScheduleSelectProps {
  schedules?: ScheduleItem[];
  selectedScheduleId?: string;
  onChange: (id: string) => void;
}

export const PurchaseScheduleSelect: FC<PurchaseScheduleSelectProps> = ({ schedules, selectedScheduleId, onChange }) => (
  <ScheduleSelect schedules={schedules} selectedId={selectedScheduleId} onChange={onChange} />
);
