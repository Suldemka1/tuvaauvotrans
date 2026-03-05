import { Hall, SeatCategory } from '@/models';

export type EventOption = {
  id: string;
  name?: string;
  title?: string;
  date?: string;
};

export type SeatsViewMode = 'visual' | 'table';

export type CategoryFormValues = {
  category: SeatCategory;
  price?: number;
};

export type SeatSelectionState = {
  selectedSeatIds: string[];
};

export type HallProps = {
  hall: Hall;
};
