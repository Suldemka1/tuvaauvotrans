import { Seat } from '@/models';

export type SeatSelection = {
  row: string;
  seat_number: string;
  seatInfo?: Seat;
};

export type PlanDimensions = {
  width: number;
  height: number;
  scale: number;
};
