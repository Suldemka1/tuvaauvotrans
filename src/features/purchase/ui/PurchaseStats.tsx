import { FC } from 'react';
import { OccupancyStats } from '@/shared/ui/OccupancyStats';
import { PurchaseHallOccupancy } from '../model/types';

interface PurchaseStatsProps {
  occupancy?: PurchaseHallOccupancy | null;
}

export const PurchaseStats: FC<PurchaseStatsProps> = ({ occupancy }) => (
  <OccupancyStats data={occupancy} loading={false} showRefresh={false} />
);
