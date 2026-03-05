import { FC } from 'react';
import { OccupancyStats } from '@/shared/ui/OccupancyStats';
import { CashierManageOccupancy } from '../model/types';

interface CashierManageStatsProps {
  occupancy?: CashierManageOccupancy | null;
  loading: boolean;
  onRefresh: () => void;
}

export const CashierManageStats: FC<CashierManageStatsProps> = ({ occupancy, loading, onRefresh }) => (
  <OccupancyStats data={occupancy} loading={loading} onRefresh={onRefresh} />
);
