import { useMemo } from 'react';
import useSWR from 'swr';
import { getCashierEvent } from '../api/get-event';
import { getCashierSeatingPlan } from '../api/get-seating-plan';
import { getCashierOccupancy } from '../api/get-occupancy';
import { getCashierTickets } from '../api/get-tickets';
import { CashierManageEvent, CashierManageOccupancy, CashierManageSeatingPlan } from './types';
import { Ticket } from '@/models/Ticket';

interface UseCashierManageParams {
  eventId: string;
  scheduleId: string;
}

interface UseCashierManageResult {
  event?: CashierManageEvent | null;
  seatingPlan?: CashierManageSeatingPlan | null;
  occupancy?: CashierManageOccupancy | null;
  tickets?: Ticket[];
  hallId?: string;
  isLoading: boolean;
  error?: Error;
  refreshAll: () => void;
  refreshOccupancy: () => void;
}

export function useCashierManage({ eventId, scheduleId }: UseCashierManageParams): UseCashierManageResult {
  const {
    data: event,
    isLoading: isEventLoading,
    error: eventError,
    mutate: mutateEvent,
  } = useSWR<CashierManageEvent | null>(['cashier-event', eventId], () => getCashierEvent(eventId), {
    shouldRetryOnError: false,
  });

  const hallId = useMemo(() => event?.hallId || event?.hall?.id, [event?.hallId, event?.hall?.id]);

  const {
    data: seatingPlan,
    isLoading: isPlanLoading,
    error: planError,
    mutate: mutatePlan,
  } = useSWR<CashierManageSeatingPlan | null>(hallId ? ['cashier-plan', hallId] : null, () => getCashierSeatingPlan(hallId as string), {
    shouldRetryOnError: false,
  });

  const {
    data: occupancy,
    isLoading: isOccupancyLoading,
    error: occupancyError,
    mutate: mutateOccupancy,
  } = useSWR<CashierManageOccupancy | null>(
    hallId ? ['cashier-occupancy', hallId, eventId, scheduleId] : null,
    () => getCashierOccupancy(hallId as string, eventId, scheduleId),
    { keepPreviousData: true, shouldRetryOnError: false }
  );

  const {
    data: tickets,
    isLoading: isTicketsLoading,
    error: ticketsError,
    mutate: mutateTickets,
  } = useSWR<Ticket[]>(
    eventId ? ['cashier-tickets', eventId, scheduleId] : null,
    () => getCashierTickets(eventId, scheduleId),
    { keepPreviousData: true, shouldRetryOnError: false }
  );

  const isLoading = isEventLoading || isPlanLoading || isOccupancyLoading || isTicketsLoading;
  const error = eventError || planError || occupancyError || ticketsError;

  const refreshAll = (): void => {
    void mutateEvent();
    void mutatePlan();
    void mutateOccupancy();
    void mutateTickets();
  };

  const refreshOccupancy = (): void => {
    void mutateOccupancy();
  };

  return {
    event,
    seatingPlan,
    occupancy,
    tickets: tickets || [],
    hallId: hallId || undefined,
    isLoading,
    error: error as Error | undefined,
    refreshAll,
    refreshOccupancy,
  };
}
