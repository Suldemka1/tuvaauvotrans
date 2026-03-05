import { useCallback, useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';
import useSWRImmutable from 'swr/immutable';
import { getPurchaseEvent } from '../api/get-event';
import { getSeatingPlan } from '../api/get-seating-plan';
import { getHallOccupancy } from '../api/get-hall-occupancy';
import { PurchaseEvent, PurchaseHallOccupancy, PurchaseSeatingPlan } from './types';

interface UsePurchaseDataParams {
  eventId: string;
  preferredScheduleId?: string;
}

interface UsePurchaseDataResult {
  event?: PurchaseEvent | null;
  seatingPlan?: PurchaseSeatingPlan | null;
  hallOccupancy?: PurchaseHallOccupancy | null;
  selectedScheduleId?: string;
  isLoading: boolean;
  error?: Error;
  setSelectedScheduleId: (id?: string) => void;
  refreshOccupancy: () => void;
  refreshAll: () => void;
}

export function usePurchaseData({ eventId, preferredScheduleId }: UsePurchaseDataParams): UsePurchaseDataResult {
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | undefined>(undefined);
  const shouldFetch = Boolean(eventId);

  const {
    data: event,
    isLoading: isEventLoading,
    error: eventError,
    mutate: mutateEvent,
  } = useSWRImmutable<PurchaseEvent | null>(
    shouldFetch ? ['purchase-event', eventId] : null,
    () => getPurchaseEvent(eventId),
    {
      shouldRetryOnError: false,
      revalidateOnFocus: false,
      errorRetryCount: 0,
    }
  );

  const hallId = event?.hallId;
  const initialScheduleId = useMemo(() => {
    if (preferredScheduleId && event?.schedules?.some((s) => s.id === preferredScheduleId)) {
      return preferredScheduleId;
    }
    return event?.schedules?.[0]?.id ?? undefined;
  }, [preferredScheduleId, event?.schedules]);

  const { data: seatingPlan, isLoading: isPlanLoading, error: planError, mutate: mutatePlan } =
    useSWRImmutable<PurchaseSeatingPlan | null>(
      hallId ? ['purchase-seating-plan', hallId] : null,
      () => getSeatingPlan(hallId as string),
      {
        shouldRetryOnError: false,
        revalidateOnFocus: false,
        errorRetryCount: 0,
      }
    );

  const occupancyScheduleId = useMemo(
    () => selectedScheduleId || initialScheduleId,
    [selectedScheduleId, initialScheduleId]
  );

  const occupancyKey = useMemo<string | null>(() => {
    if (!hallId) {
      return null;
    }
    // Используем строку вместо массива для стабильности ключа
    return `purchase-hall-occupancy:${hallId}:${eventId}:${occupancyScheduleId ?? 'none'}`;
  }, [hallId, eventId, occupancyScheduleId]);

  const { data: hallOccupancy, isLoading: isOccupancyLoading, error: occupancyError, mutate: mutateOccupancy } = useSWR<
    PurchaseHallOccupancy | null
  >(
    occupancyKey,
    () =>
      getHallOccupancy(
        hallId as string,
        eventId,
        occupancyScheduleId
      ),
    {
      keepPreviousData: true,
      shouldRetryOnError: false,
      revalidateOnFocus: false,
    }
  );

  const isLoading = isEventLoading || isPlanLoading || isOccupancyLoading;
  const error = eventError || planError || occupancyError;

  const refreshOccupancy = useCallback((): void => {
    if (occupancyKey) {
      void mutateOccupancy();
    }
  }, [occupancyKey, mutateOccupancy]);

  const refreshAll = useCallback((): void => {
    if (shouldFetch) {
      void mutateEvent();
    }
    if (hallId) {
      void mutatePlan();
    }
    if (occupancyKey) {
      void mutateOccupancy();
    }
  }, [shouldFetch, hallId, occupancyKey, mutateEvent, mutatePlan, mutateOccupancy]);

  useEffect(() => {
    // Если еще не выбрано расписание или пришло новое предпочтение — выставляем его
    if (!selectedScheduleId && initialScheduleId) {
      setSelectedScheduleId(initialScheduleId);
    }
    if (
      initialScheduleId &&
      selectedScheduleId &&
      initialScheduleId !== selectedScheduleId &&
      preferredScheduleId === initialScheduleId
    ) {
      setSelectedScheduleId(initialScheduleId);
    }
  }, [initialScheduleId, preferredScheduleId, selectedScheduleId]);

  return {
    event,
    seatingPlan,
    hallOccupancy,
    selectedScheduleId: selectedScheduleId || initialScheduleId,
    isLoading,
    error: error as Error | undefined,
    setSelectedScheduleId,
    refreshOccupancy,
    refreshAll,
  };
}
