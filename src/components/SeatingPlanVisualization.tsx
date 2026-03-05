'use client';

import { FC, useMemo, useState } from 'react';
import { App, Form } from 'antd';
import { SeatingPlan, Seat } from '@/models';
import ticketingService from '@/services/ticketingService';
import SeatingPlanVisualizationView from './SeatingPlanVisualization/SeatingPlanVisualizationView';
import { buildSeatsMap, findSeatInMap } from './SeatingPlanVisualization/seatUtils';
import { canSellSeat } from './SeatingPlanVisualization/statusUtils';
import { PlanDimensions, SeatSelection } from './SeatingPlanVisualization/types';

const formatPhoneInput = (value: string = ''): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '+7';

  let normalized = digits;
  if (normalized.startsWith('8')) normalized = `7${normalized.slice(1)}`;
  if (!normalized.startsWith('7')) normalized = `7${normalized}`;
  normalized = normalized.slice(0, 11);

  const tail = normalized.slice(1);
  const part1 = tail.slice(0, 3);
  const part2 = tail.slice(3, 6);
  const part3 = tail.slice(6, 8);
  const part4 = tail.slice(8, 10);

  let result = '+7';
  if (part1) result += ` (${part1}`;
  if (part1.length === 3) result += ')';
  if (part2) result += ` ${part2}`;
  if (part3) result += `-${part3}`;
  if (part4) result += `-${part4}`;

  return result;
};

const formatPhoneE164 = (value: string = ''): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  let normalized = digits;
  if (normalized.startsWith('8')) normalized = `7${normalized.slice(1)}`;
  if (!normalized.startsWith('7')) normalized = `7${normalized}`;
  return `+${normalized.slice(0, 11)}`;
};

interface SeatingPlanVisualizationProps {
  seatingPlan: SeatingPlan;
  seats?: Seat[];
  hallId: string;
  eventId?: string;
  scheduleId?: string;
  onSeatUpdate?: () => void;
  paymentMode?: boolean;
  cashierMode?: boolean;
  categoryManagementMode?: boolean;
  selectedSeatIds?: string[];
  onSeatSelect?: (seatIds: string[]) => void;
  onSeatAddToCart?: (seat: any) => void;
  cartSeatIds?: string[];
  viewMode?: 'plan' | 'table';
}

type MessageApi = {
  info: (content: string) => void;
  success: (content: string) => void;
  warning: (content: string) => void;
  error: (content: string) => void;
};

const getPlanData = (seatingPlan: SeatingPlan): any | null => {
  const rawPlan = (seatingPlan as any).planData;
  if (rawPlan && typeof rawPlan === 'object') return rawPlan;
  if (seatingPlan.data && typeof seatingPlan.data === 'object') return seatingPlan.data;
  return null;
};

const getPlanDimensions = (planData: any): PlanDimensions => {
  if (!planData?.size) {
    return { width: 800, height: 600, scale: 1 };
  }

  const maxWidth = 1000;
  const maxHeight = 700;
  const scaleX = maxWidth / planData.size.width;
  const scaleY = maxHeight / planData.size.height;
  const scale = Math.min(scaleX, scaleY, 1);

  return {
    width: planData.size.width * scale,
    height: planData.size.height * scale,
    scale,
  };
};

const createCategoryColorGetter = (planData: any) => (categoryName: string): string => {
  if (!planData?.categories) return '#cccccc';
  const category = planData.categories.find((cat: any) => cat.name === categoryName);
  return category?.color || '#cccccc';
};

const createSeatInfoGetter = (seatsMap: Map<string, Seat>) => (rowNumber: string, seatNumber: string): Seat | null =>
  findSeatInMap(seatsMap, {
    row: String(rowNumber || '').trim(),
    number: String(seatNumber || '').trim(),
  });

const buildSeatsByRow = (seats: Seat[]) => {
  const map = new Map<string, Seat[]>();
  seats.forEach((seat) => {
    const rowKey = String(seat.row || '').trim() || '—';
    const list = map.get(rowKey) || [];
    list.push(seat);
    map.set(rowKey, list);
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([row, rowSeats]) => ({
      row,
      seats: rowSeats.sort((a, b) => Number(a.number) - Number(b.number)),
    }));
};

const getSelectedSeats = (selectedSeat: SeatSelection | null, selectedSeats: SeatSelection[]) =>
  selectedSeats.length > 0 ? selectedSeats : selectedSeat ? [selectedSeat] : [];

const getValidSeats = (params: {
  seatsToProcess: SeatSelection[];
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
}) => {
  const { seatsToProcess, getSeatInfo } = params;
  const validSeats = seatsToProcess.filter((seat) => {
    const seatInfo = getSeatInfo(seat.row, seat.seat_number);
    return seatInfo && seatInfo.id;
  });
  const seatIds = validSeats
    .map((seat) => getSeatInfo(seat.row, seat.seat_number))
    .filter(Boolean)
    .map((seat) => seat!.id);

  return { validSeats, seatIds };
};

const resetSelection = (params: {
  form: any;
  setSelectedSeat: (seat: SeatSelection | null) => void;
  setSelectedSeats: (seats: SeatSelection[]) => void;
}) => {
  params.form.resetFields();
  params.setSelectedSeat(null);
  params.setSelectedSeats([]);
};

const openSeatForSale = (params: {
  seatInfo: Seat;
  setSelectedSeat: (seat: SeatSelection | null) => void;
  setSelectedSeats: (seats: SeatSelection[]) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
}) => {
  if (!canSellSeat(params.seatInfo)) return;
  const selectedSeatData = {
    row: String(params.seatInfo.row || '').trim(),
    seat_number: String(params.seatInfo.number || '').trim(),
    seatInfo: params.seatInfo,
  };
  params.setSelectedSeat(selectedSeatData);
  params.setSelectedSeats([selectedSeatData]);
  params.setCreateTicketModalVisible(true);
};

const handleCategorySelection = (params: {
  categoryManagementMode: boolean;
  onSeatSelect?: (seatIds: string[]) => void;
  selectedSeatIds: string[];
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
  seatData: any;
  rowData: any;
  event?: React.MouseEvent;
}): boolean => {
  if (!params.categoryManagementMode || !params.onSeatSelect) return false;

  const rowNumber = String(params.rowData.row_number || '');
  const seatNumber = String(params.seatData.seat_number || '');
  const seatInfo = params.getSeatInfo(rowNumber, seatNumber);

  if (!seatInfo || !seatInfo.id) {
    params.message.warning(
      `Место не найдено в базе данных. Ряд: ${rowNumber}, Место: ${seatNumber}. ` +
        'Убедитесь, что места созданы из плана рассадки.',
    );
    return true;
  }

  const isCtrlPressed = params.event?.ctrlKey || params.event?.metaKey;
  const newSelectedIds = isCtrlPressed
    ? params.selectedSeatIds.includes(seatInfo.id)
      ? params.selectedSeatIds.filter((id) => id !== seatInfo.id)
      : [...params.selectedSeatIds, seatInfo.id]
    : [seatInfo.id];

  params.onSeatSelect(newSelectedIds);
  return true;
};

const handleSeatTicketing = (params: {
  eventId?: string;
  paymentMode: boolean;
  cartSeatIds: string[];
  onSeatAddToCart?: (seat: any) => void;
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
  seatData: any;
  rowData: any;
  setSelectedSeat: (seat: SeatSelection | null) => void;
  setSelectedSeats: (seats: SeatSelection[]) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
  setTransferModalVisible: (value: boolean) => void;
}) => {
  if (!params.eventId) {
    params.message.warning('Пока не сделано)');
    return;
  }

  const rowNumber = String(params.rowData.row_number || '').trim();
  const seatNumber = String(params.seatData.seat_number || '').trim();
  const seatInfo = params.getSeatInfo(rowNumber, seatNumber);

  if (!seatInfo) {
    params.message.warning(
      `Место не найдено в базе данных. Ряд: ${rowNumber}, Место: ${seatNumber}. ` +
        'Пожалуйста, убедитесь, что места созданы из плана рассадки.',
    );
    return;
  }

  if (seatInfo.isIncludedInEvent === false) {
    params.message.info('Это место исключено из продажи');
    return;
  }

  const statusStr = String(seatInfo.status).toLowerCase();
  if (['blocked', 'reserved'].includes(statusStr)) {
    params.message.info('Это место недоступно для выбора');
    return;
  }

  const tickets = seatInfo.tickets || [];
  const activeTicket = Array.isArray(tickets)
    ? tickets.find((t: any) => t.eventId === params.eventId && ['purchased', 'reserved', 'used'].includes(t.status))
    : tickets && (tickets as any).eventId === params.eventId
      ? tickets
      : null;

  if (activeTicket || ['occupied', 'sold'].includes(statusStr)) {
    if (!params.paymentMode) {
      params.setSelectedSeat({ row: rowNumber, seat_number: seatNumber, seatInfo });
      params.setTransferModalVisible(true);
    } else {
      params.message.info('Это место уже занято или зарезервировано');
    }
    return;
  }

  if (params.paymentMode && params.onSeatAddToCart) {
    if (params.cartSeatIds.includes(seatInfo.id)) {
      params.message.info('Это место уже в корзине');
      return;
    }
    params.onSeatAddToCart({ row: rowNumber, seat_number: seatNumber, seatInfo, ...params.seatData });
    params.message.success(`Место Ряд ${rowNumber}, Место ${seatNumber} добавлено в корзину`);
    return;
  }

  if (!params.paymentMode) {
    const selectedSeatData = { row: rowNumber, seat_number: seatNumber, seatInfo, ...params.seatData };
    params.setSelectedSeat(selectedSeatData);
    params.setSelectedSeats([selectedSeatData]);
    params.setCreateTicketModalVisible(true);
  }
};

const handleCashierAcquiring = async (params: {
  eventId: string;
  scheduleId?: string;
  seatIds: string[];
  validSeats: SeatSelection[];
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: string;
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
}) => {
  if (params.validSeats.length > 1) {
    await ticketingService.purchaseConcertTickets(params.eventId, {
      seatIds: params.seatIds,
      scheduleId: params.scheduleId,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      customerPhone: params.customerPhone,
      paymentMethod: 'cash',
    });
    params.message.success(
      `Успешно создано ${params.validSeats.length} билетов (оплата через эквайринг)`,
    );
    return;
  }

  const seatInfo = params.getSeatInfo(params.validSeats[0].row, params.validSeats[0].seat_number);
  await ticketingService.manualSeatAssignment({
    eventId: params.eventId,
    scheduleId: params.scheduleId,
    seatId: seatInfo!.id,
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    customerPhone: params.customerPhone,
    notes: params.notes ? `${params.notes}\nОплата через эквайринг` : 'Оплата через эквайринг',
  });
  params.message.success('Билет успешно создан (оплата через эквайринг)');
};

const handleUserAcquiring = async (params: {
  eventId: string;
  scheduleId?: string;
  seatIds: string[];
  validSeats: SeatSelection[];
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: string;
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
}) => {
  if (params.validSeats.length > 1) {
    const result = await ticketingService.reserveTicketsForPayment({
      eventId: params.eventId,
      scheduleId: params.scheduleId,
      seatIds: params.seatIds,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      customerPhone: params.customerPhone,
      notes: params.notes,
    });

    if (result.paymentUrl) {
      window.open(result.paymentUrl, '_blank');
      params.message.success(
        `${params.validSeats.length} билетов зарезервированы. Страница оплаты открыта в новой вкладке.`,
      );
    } else {
      params.message.warning('Билеты зарезервированы, но URL оплаты не получен.');
    }
    return;
  }

  const seatInfo = params.getSeatInfo(params.validSeats[0].row, params.validSeats[0].seat_number);
  const result = await ticketingService.reserveTicketForPayment({
    eventId: params.eventId,
    scheduleId: params.scheduleId,
    seatId: seatInfo!.id,
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    customerPhone: params.customerPhone,
    notes: params.notes,
  });

  if (result.paymentUrl) {
    window.open(result.paymentUrl, '_blank');
    params.message.success('Билет зарезервирован. Страница оплаты открыта в новой вкладке.');
  } else {
    params.message.warning('Билет зарезервирован, но URL оплаты не получен.');
  }
};

const handleCashPurchase = async (params: {
  eventId: string;
  scheduleId?: string;
  seatIds: string[];
  validSeats: SeatSelection[];
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: string;
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
}) => {
  if (params.validSeats.length > 1) {
    await ticketingService.purchaseConcertTickets(params.eventId, {
      seatIds: params.seatIds,
      scheduleId: params.scheduleId,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      customerPhone: params.customerPhone,
      paymentMethod: 'cash',
    });
    params.message.success(`Успешно создано ${params.validSeats.length} билетов`);
    return;
  }

  const seatInfo = params.getSeatInfo(params.validSeats[0].row, params.validSeats[0].seat_number);
  await ticketingService.manualSeatAssignment({
    eventId: params.eventId,
    scheduleId: params.scheduleId,
    seatId: seatInfo!.id,
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    customerPhone: params.customerPhone,
    notes: params.notes,
  });
  params.message.success('Билет успешно создан');
};

const resolveTicketSeats = (params: {
  selectedSeat: SeatSelection | null;
  selectedSeats: SeatSelection[];
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
  resetSelection: () => void;
  setCreateTicketModalVisible: (value: boolean) => void;
}) => {
  const seatsToProcess = getSelectedSeats(params.selectedSeat, params.selectedSeats);
  if (seatsToProcess.length === 0) {
    params.message.warning('Не выбрано ни одного места');
    return null;
  }

  const { validSeats, seatIds } = getValidSeats({
    seatsToProcess,
    getSeatInfo: params.getSeatInfo,
  });
  if (validSeats.length === 0) {
    params.message.warning(
      'Места не найдены в базе данных. Пожалуйста, сначала создайте места из плана рассадки.',
    );
    params.setCreateTicketModalVisible(false);
    params.resetSelection();
    return null;
  }

  return { validSeats, seatIds };
};

const getCustomerContacts = (values: any) => ({
  customerEmail: values.customerEmail?.trim() || undefined,
  customerPhone: formatPhoneE164(values.customerPhone),
});

const processTicketPayment = async (params: {
  eventId: string;
  scheduleId?: string;
  cashierMode: boolean;
  paymentMode: boolean;
  seatIds: string[];
  validSeats: SeatSelection[];
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: string;
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
  paymentMethod: string;
}) => {
  if (params.paymentMethod === 'acquiring') {
    if (params.cashierMode) {
      await handleCashierAcquiring({
        eventId: params.eventId,
        scheduleId: params.scheduleId,
        seatIds: params.seatIds,
        validSeats: params.validSeats,
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        customerPhone: params.customerPhone,
        notes: params.notes,
        getSeatInfo: params.getSeatInfo,
        message: params.message,
      });
      return;
    }
    if (params.paymentMode) {
      await handleUserAcquiring({
        eventId: params.eventId,
        scheduleId: params.scheduleId,
        seatIds: params.seatIds,
        validSeats: params.validSeats,
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        customerPhone: params.customerPhone,
        notes: params.notes,
        getSeatInfo: params.getSeatInfo,
        message: params.message,
      });
      return;
    }
  }

  await handleCashPurchase({
    eventId: params.eventId,
    scheduleId: params.scheduleId,
    seatIds: params.seatIds,
    validSeats: params.validSeats,
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    customerPhone: params.customerPhone,
    notes: params.notes,
    getSeatInfo: params.getSeatInfo,
    message: params.message,
  });
};

const handleCreateTicket = async (params: {
  eventId?: string;
  scheduleId?: string;
  cashierMode: boolean;
  paymentMode: boolean;
  selectedSeat: SeatSelection | null;
  selectedSeats: SeatSelection[];
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  onSeatUpdate?: () => void;
  message: MessageApi;
  resetSelection: () => void;
  setLoading: (value: boolean) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
  values: any;
}) => {
  if (!params.eventId) return;

  const resolved = resolveTicketSeats({
    selectedSeat: params.selectedSeat,
    selectedSeats: params.selectedSeats,
    getSeatInfo: params.getSeatInfo,
    message: params.message,
    resetSelection: params.resetSelection,
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
  });
  if (!resolved) return;

  const { customerEmail, customerPhone } = getCustomerContacts(params.values);

  try {
    params.setLoading(true);
    await processTicketPayment({
      eventId: params.eventId,
      scheduleId: params.scheduleId,
      cashierMode: params.cashierMode,
      paymentMode: params.paymentMode,
      seatIds: resolved.seatIds,
      validSeats: resolved.validSeats,
      customerName: params.values.customerName,
      customerEmail,
      customerPhone,
      notes: params.values.notes,
      getSeatInfo: params.getSeatInfo,
      message: params.message,
      paymentMethod: params.values.paymentMethod,
    });
    params.setCreateTicketModalVisible(false);
    params.resetSelection();
    params.onSeatUpdate?.();
  } catch (error: any) {
    params.message.error(error?.response?.data?.message || error?.message || 'Ошибка при создании билетов');
  } finally {
    params.setLoading(false);
  }
};

const handleTransfer = async (params: {
  eventId?: string;
  selectedSeat: SeatSelection | null;
  seats: Seat[];
  message: MessageApi;
  setLoading: (value: boolean) => void;
  setTransferModalVisible: (value: boolean) => void;
  resetSelection: () => void;
  onSeatUpdate?: () => void;
  values: any;
}) => {
  if (!params.selectedSeat || !params.selectedSeat.seatInfo || !params.eventId) return;

  try {
    params.setLoading(true);
    const tickets = params.selectedSeat.seatInfo.tickets;
    const ticketList = Array.isArray(tickets) ? tickets : tickets ? [tickets] : [];
    const ticket = ticketList.find((t: any) => t.eventId === params.eventId);

    if (!ticket?.id) {
      params.message.error('Билет не найден для выбранного события');
      return;
    }

    const newSeatNumber =
      typeof params.values.newNumber === 'string'
        ? parseInt(params.values.newNumber, 10)
        : params.values.newNumber;
    const newSeat = params.seats.find((seat) => {
      const seatNumber = typeof seat.number === 'string' ? parseInt(seat.number, 10) : seat.number;
      const statusStr = String(seat.status).toLowerCase();
      return seat.row === params.values.newRow && seatNumber === newSeatNumber && statusStr === 'available';
    });

    if (!newSeat) {
      params.message.error('Новое место не найдено или занято');
      return;
    }

    await ticketingService.transferSeat(ticket.id, newSeat.id, params.values.notes);
    params.message.success('Зритель успешно пересажен');
    params.setTransferModalVisible(false);
    params.resetSelection();
    params.onSeatUpdate?.();
  } catch (error: any) {
    params.message.error(error?.response?.data?.message || error?.message || 'Ошибка при пересадке зрителя');
  } finally {
    params.setLoading(false);
  }
};

const createSeatClickHandler = (params: {
  categoryManagementMode: boolean;
  onSeatSelect?: (seatIds: string[]) => void;
  selectedSeatIds: string[];
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  message: MessageApi;
  eventId?: string;
  paymentMode: boolean;
  cartSeatIds: string[];
  onSeatAddToCart?: (seat: any) => void;
  setSelectedSeat: (seat: SeatSelection | null) => void;
  setSelectedSeats: (seats: SeatSelection[]) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
  setTransferModalVisible: (value: boolean) => void;
}) => (seatData: any, rowData: any, event?: React.MouseEvent) => {
  const handled = handleCategorySelection({
    categoryManagementMode: params.categoryManagementMode,
    onSeatSelect: params.onSeatSelect,
    selectedSeatIds: params.selectedSeatIds,
    getSeatInfo: params.getSeatInfo,
    message: params.message,
    seatData,
    rowData,
    event,
  });
  if (handled) return;
  if (params.categoryManagementMode && !params.eventId) return;
  handleSeatTicketing({
    eventId: params.eventId,
    paymentMode: params.paymentMode,
    cartSeatIds: params.cartSeatIds,
    onSeatAddToCart: params.onSeatAddToCart,
    getSeatInfo: params.getSeatInfo,
    message: params.message,
    seatData,
    rowData,
    setSelectedSeat: params.setSelectedSeat,
    setSelectedSeats: params.setSelectedSeats,
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
    setTransferModalVisible: params.setTransferModalVisible,
  });
};

const createSellSeatHandler = (params: {
  setSelectedSeat: (seat: SeatSelection | null) => void;
  setSelectedSeats: (seats: SeatSelection[]) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
}) => (seatInfo: Seat) =>
  openSeatForSale({
    seatInfo,
    setSelectedSeat: params.setSelectedSeat,
    setSelectedSeats: params.setSelectedSeats,
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
  });

const createCancelCreateHandler = (params: {
  setCreateTicketModalVisible: (value: boolean) => void;
  clearSelection: () => void;
}) => () => {
  params.setCreateTicketModalVisible(false);
  params.clearSelection();
};

const createSubmitCreateHandler = (params: {
  eventId?: string;
  scheduleId?: string;
  cashierMode: boolean;
  paymentMode: boolean;
  selectedSeat: SeatSelection | null;
  selectedSeats: SeatSelection[];
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  onSeatUpdate?: () => void;
  message: MessageApi;
  clearSelection: () => void;
  setLoading: (value: boolean) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
}) => (values: any) =>
  handleCreateTicket({
    eventId: params.eventId,
    scheduleId: params.scheduleId,
    cashierMode: params.cashierMode,
    paymentMode: params.paymentMode,
    selectedSeat: params.selectedSeat,
    selectedSeats: params.selectedSeats,
    getSeatInfo: params.getSeatInfo,
    onSeatUpdate: params.onSeatUpdate,
    message: params.message,
    resetSelection: params.clearSelection,
    setLoading: params.setLoading,
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
    values,
  });

const createCancelTransferHandler = (params: {
  setTransferModalVisible: (value: boolean) => void;
  clearSelection: () => void;
}) => () => {
  params.setTransferModalVisible(false);
  params.clearSelection();
};

const createSubmitTransferHandler = (params: {
  eventId?: string;
  selectedSeat: SeatSelection | null;
  seats: Seat[];
  message: MessageApi;
  setLoading: (value: boolean) => void;
  setTransferModalVisible: (value: boolean) => void;
  clearSelection: () => void;
  onSeatUpdate?: () => void;
}) => (values: any) =>
  handleTransfer({
    eventId: params.eventId,
    selectedSeat: params.selectedSeat,
    seats: params.seats,
    message: params.message,
    setLoading: params.setLoading,
    setTransferModalVisible: params.setTransferModalVisible,
    resetSelection: params.clearSelection,
    onSeatUpdate: params.onSeatUpdate,
    values,
  });

const buildPlanProps = (params: {
  viewMode: 'plan' | 'table';
  seatsByRow: { row: string; seats: Seat[] }[];
  planData: any;
  dimensions: PlanDimensions;
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  getCategoryColor: (categoryName: string) => string;
  categoryManagementMode: boolean;
  selectedSeatIds: string[];
  paymentMode: boolean;
  cartSeatIds: string[];
  eventId?: string;
  onSeatSelect?: (seatIds: string[]) => void;
  onSeatAddToCart?: (seat: any) => void;
  setSelectedSeat: (seat: SeatSelection | null) => void;
  setSelectedSeats: (seats: SeatSelection[]) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
  setTransferModalVisible: (value: boolean) => void;
  message: MessageApi;
}) => ({
  viewMode: params.viewMode,
  seatsByRow: params.seatsByRow,
  planData: params.planData,
  dimensions: params.dimensions,
  getSeatInfo: params.getSeatInfo,
  getCategoryColor: params.getCategoryColor,
  categoryManagementMode: params.categoryManagementMode,
  selectedSeatIds: params.selectedSeatIds,
  paymentMode: params.paymentMode,
  cartSeatIds: params.cartSeatIds,
  eventId: params.eventId,
  onSeatClick: createSeatClickHandler({
    categoryManagementMode: params.categoryManagementMode,
    onSeatSelect: params.onSeatSelect,
    selectedSeatIds: params.selectedSeatIds,
    getSeatInfo: params.getSeatInfo,
    message: params.message,
    eventId: params.eventId,
    paymentMode: params.paymentMode,
    cartSeatIds: params.cartSeatIds,
    onSeatAddToCart: params.onSeatAddToCart,
    setSelectedSeat: params.setSelectedSeat,
    setSelectedSeats: params.setSelectedSeats,
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
    setTransferModalVisible: params.setTransferModalVisible,
  }),
  onSellSeat: createSellSeatHandler({
    setSelectedSeat: params.setSelectedSeat,
    setSelectedSeats: params.setSelectedSeats,
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
  }),
});

const buildModalProps = (params: {
  createTicketModalVisible: boolean;
  transferModalVisible: boolean;
  selectedSeat: SeatSelection | null;
  selectedSeats: SeatSelection[];
  cashierMode: boolean;
  paymentMode: boolean;
  loading: boolean;
  form: ReturnType<typeof Form.useForm>[0];
  seats: Seat[];
  eventId?: string;
  scheduleId?: string;
  getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
  onSeatUpdate?: () => void;
  message: MessageApi;
  setLoading: (value: boolean) => void;
  setCreateTicketModalVisible: (value: boolean) => void;
  setTransferModalVisible: (value: boolean) => void;
  clearSelection: () => void;
}) => ({
  createTicketModalVisible: params.createTicketModalVisible,
  transferModalVisible: params.transferModalVisible,
  selectedSeat: params.selectedSeat,
  selectedSeats: params.selectedSeats,
  cashierMode: params.cashierMode,
  paymentMode: params.paymentMode,
  loading: params.loading,
  form: params.form,
  seats: params.seats,
  onCancelCreate: createCancelCreateHandler({
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
    clearSelection: params.clearSelection,
  }),
  onSubmitCreate: createSubmitCreateHandler({
    eventId: params.eventId,
    scheduleId: params.scheduleId,
    cashierMode: params.cashierMode,
    paymentMode: params.paymentMode,
    selectedSeat: params.selectedSeat,
    selectedSeats: params.selectedSeats,
    getSeatInfo: params.getSeatInfo,
    onSeatUpdate: params.onSeatUpdate,
    message: params.message,
    clearSelection: params.clearSelection,
    setLoading: params.setLoading,
    setCreateTicketModalVisible: params.setCreateTicketModalVisible,
  }),
  onPhoneChange: (value: string) =>
    params.form.setFieldsValue({ customerPhone: formatPhoneInput(value) }),
  onCancelTransfer: createCancelTransferHandler({
    setTransferModalVisible: params.setTransferModalVisible,
    clearSelection: params.clearSelection,
  }),
  onSubmitTransfer: createSubmitTransferHandler({
    eventId: params.eventId,
    selectedSeat: params.selectedSeat,
    seats: params.seats,
    message: params.message,
    setLoading: params.setLoading,
    setTransferModalVisible: params.setTransferModalVisible,
    clearSelection: params.clearSelection,
    onSeatUpdate: params.onSeatUpdate,
  }),
});

const buildViewProps = (params: Parameters<typeof buildPlanProps>[0] & Parameters<typeof buildModalProps>[0]) => ({
  ...buildPlanProps(params),
  ...buildModalProps(params),
});

const SeatingPlanVisualization: FC<SeatingPlanVisualizationProps> = ({
  seatingPlan,
  seats = [],
  eventId,
  scheduleId,
  onSeatUpdate,
  paymentMode = false,
  cashierMode = false,
  categoryManagementMode = false,
  selectedSeatIds = [],
  onSeatSelect,
  onSeatAddToCart,
  cartSeatIds = [],
  viewMode = 'plan',
}) => {
  const { message } = App.useApp();
  const [selectedSeat, setSelectedSeat] = useState<SeatSelection | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<SeatSelection[]>([]);
  const [createTicketModalVisible, setCreateTicketModalVisible] = useState(false);
  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const planData = useMemo(() => getPlanData(seatingPlan), [seatingPlan]);
  const seatsMap = useMemo(() => buildSeatsMap(seats), [seats]);
  const seatsByRow = useMemo(() => buildSeatsByRow(seats), [seats]);
  const dimensions = useMemo(() => getPlanDimensions(planData), [planData]);
  const getCategoryColor = useMemo(() => createCategoryColorGetter(planData), [planData]);
  const getSeatInfo = useMemo(() => createSeatInfoGetter(seatsMap), [seatsMap]);

  const clearSelection = () => resetSelection({ form, setSelectedSeat, setSelectedSeats });
  const viewProps = buildViewProps({
    viewMode,
    seatsByRow,
    planData,
    dimensions,
    getSeatInfo,
    getCategoryColor,
    categoryManagementMode,
    selectedSeatIds,
    paymentMode,
    cartSeatIds,
    eventId,
    onSeatSelect,
    onSeatAddToCart,
    setSelectedSeat,
    setSelectedSeats,
    setCreateTicketModalVisible,
    setTransferModalVisible,
    createTicketModalVisible,
    transferModalVisible,
    selectedSeat,
    selectedSeats,
    cashierMode,
    loading,
    setLoading,
    form,
    seats,
    message,
    scheduleId,
    onSeatUpdate,
    clearSelection,
  });

  return <SeatingPlanVisualizationView {...viewProps} />;
};

export default SeatingPlanVisualization;
