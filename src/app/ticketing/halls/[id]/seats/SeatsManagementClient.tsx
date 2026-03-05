'use client';

import { FC, useEffect, useState, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Form, message } from 'antd';
import { Hall } from '@/models';
import ticketingService from '@/services/ticketingService';
import SeatsManagementView from './components/SeatsManagementView';
import { EventOption, SeatsViewMode } from './components/types';
import { rublesToKopecks } from '@/utils/money';

type Props = {
  hall: Hall;
  initialSeats: any[];
};

const PRETIX_URL = 'https://seats.pretix.eu/';
const FILE_UPLOAD_ID = 'json-file-upload';
const FILE_UPLOAD_UPDATE_ID = 'json-file-upload-update';

const selectHallEvents = (eventsList: EventOption[], hallId: string) =>
  eventsList.filter(
    (event: any) => event.hallId === hallId || event.hall?.id === hallId || event.hall_id === hallId,
  );

const loadInitialData = async (params: {
  hallId: string;
  selectedEventId?: string;
  setEvents: (events: EventOption[]) => void;
  setSelectedEventId: (value: string | undefined) => void;
  setEventsLoading: (value: boolean) => void;
  setPlanLoading: (value: boolean) => void;
  setSeatingPlan: (plan: any) => void;
}) => {
  try {
    params.setEventsLoading(true);
    const eventsList = await ticketingService.getEvents();
    const hallEvents = selectHallEvents(eventsList, params.hallId);
    params.setEvents(hallEvents);
    if (hallEvents.length > 0 && !params.selectedEventId) {
      params.setSelectedEventId(hallEvents[0].id);
    }
  } catch {
    params.setEvents([]);
  } finally {
    params.setEventsLoading(false);
  }

  try {
    params.setPlanLoading(true);
    const plan = await ticketingService.getSeatingPlan(params.hallId);
    params.setSeatingPlan(plan);
  } catch (error: any) {
    if (error?.response?.status !== 404) {
      params.setSeatingPlan(null);
    } else {
      params.setSeatingPlan(null);
    }
  } finally {
    params.setPlanLoading(false);
  }
};

const resolveDefaultViewMode = (seatingPlan: any, seatsCount: number): SeatsViewMode => {
  if (seatingPlan && seatsCount === 0) return 'visual';
  if (seatsCount > 0 && !seatingPlan) return 'table';
  if (seatsCount > 0 && seatingPlan) return 'visual';
  return 'visual';
};

const openPretix = () => {
  window.open(PRETIX_URL, '_blank');
};

const refreshSeats = async (params: {
  hallId: string;
  eventId?: string;
  setSeats: (seats: any[]) => void;
  setLoading: (value: boolean) => void;
  silent?: boolean;
}) => {
  params.setLoading(true);
  try {
    const updatedSeats = await ticketingService.getHallSeats(
      params.hallId,
      params.eventId,
    );
    params.setSeats(updatedSeats);
    if (!params.silent) {
      message.success('Список мест обновлен');
    }
  } catch {
    if (!params.silent) {
      message.error('Ошибка при обновлении списка мест');
    }
  } finally {
    params.setLoading(false);
  }
};

const updateSeatingPlan = async (params: {
  hallId: string;
  setSeatingPlan: (plan: any) => void;
}) => {
  try {
    const updatedPlan = await ticketingService.getSeatingPlan(params.hallId);
    params.setSeatingPlan(updatedPlan);
  } catch {
    params.setSeatingPlan(null);
  }
};

const updateSeatsAndPlan = async (params: {
  hallId: string;
  eventId?: string;
  setSeatingPlan: (plan: any) => void;
  setSeats: (seats: any[]) => void;
}) => {
  await updateSeatingPlan({ hallId: params.hallId, setSeatingPlan: params.setSeatingPlan });
  const updatedSeats = await ticketingService.getHallSeats(
    params.hallId,
    params.eventId,
  );
  params.setSeats(updatedSeats);
};

const parsePlanJson = (raw: string) => {
  try {
    return { data: JSON.parse(raw), error: null };
  } catch (error: any) {
    return { data: null, error };
  }
};

const uploadPlanFromFile = async (params: {
  hallId: string;
  hallName: string;
  file: File;
  eventId?: string;
  setLoading: (value: boolean) => void;
  setSeatingPlan: (plan: any) => void;
  setSeats: (seats: any[]) => void;
}) => {
  if (!params.file.name.toLowerCase().endsWith('.json')) {
    message.error('Пожалуйста, выберите JSON файл');
    return;
  }

  params.setLoading(true);
  try {
    const fileContent = await params.file.text();
    const parsed = parsePlanJson(fileContent);
    if (parsed.error) {
      message.error('Неверный формат JSON файла. Пожалуйста, проверьте файл');
      return;
    }

    const planData = parsed.data;
    if (!planData?.zones || !Array.isArray(planData.zones)) {
      message.warning('JSON файл не содержит зон (zones). Убедитесь, что файл экспортирован из Pretix.');
    }

    await ticketingService.importSeatingPlanFromFile(
      params.hallId,
      planData,
      `План рассадки для ${params.hallName}`,
    );
    message.success('План рассадки успешно загружен из файла');
    await updateSeatsAndPlan({
      hallId: params.hallId,
      eventId: params.eventId,
      setSeatingPlan: params.setSeatingPlan,
      setSeats: params.setSeats,
    });
  } catch (error: any) {
    message.error(error?.message || 'Ошибка при загрузке плана рассадки из файла');
  } finally {
    params.setLoading(false);
  }
};

const savePlanFromTextarea = async (params: {
  hallId: string;
  hallName: string;
  seatingPlanJson: string;
  eventId?: string;
  setLoading: (value: boolean) => void;
  setSeatingPlanJson: (value: string) => void;
  setSeatingPlanModalVisible: (value: boolean) => void;
  setSeatingPlan: (plan: any) => void;
  setSeats: (seats: any[]) => void;
}) => {
  if (!params.seatingPlanJson.trim()) {
    message.error('Пожалуйста, вставьте JSON объект плана рассадки');
    return;
  }

  const parsed = parsePlanJson(params.seatingPlanJson);
  if (parsed.error) {
    message.error('Неверный формат JSON. Пожалуйста, проверьте данные');
    return;
  }

  params.setLoading(true);
  try {
    await ticketingService.importSeatingPlanFromFile(
      params.hallId,
      parsed.data,
      `План рассадки для ${params.hallName}`,
    );
    message.success('План рассадки успешно сохранен и места созданы');
    params.setSeatingPlanModalVisible(false);
    params.setSeatingPlanJson('');
    await updateSeatsAndPlan({
      hallId: params.hallId,
      eventId: params.eventId,
      setSeatingPlan: params.setSeatingPlan,
      setSeats: params.setSeats,
    });
  } catch (error: any) {
    message.error(error?.message || 'Ошибка при сохранении плана рассадки');
  } finally {
    params.setLoading(false);
  }
};

const createSeatsFromPlan = async (params: {
  hallId: string;
  eventId?: string;
  setLoading: (value: boolean) => void;
  setSeats: (seats: any[]) => void;
}) => {
  params.setLoading(true);
  try {
    await ticketingService.createSeatsFromPlan(params.hallId);
    await refreshSeats({
      hallId: params.hallId,
      eventId: params.eventId,
      setSeats: params.setSeats,
      setLoading: params.setLoading,
    });
    message.success('Места созданы из плана рассадки');
  } catch (error: any) {
    message.error(error?.response?.data?.message || error?.message || 'Ошибка при создании мест из плана рассадки');
  } finally {
    params.setLoading(false);
  }
};

const saveCategoryForSeats = async (params: {
  hallId: string;
  selectedSeatIds: string[];
  eventId?: string;
  categoryForm: any;
  setLoading: (value: boolean) => void;
  setCategoryModalVisible: (value: boolean) => void;
  setSelectedSeatIds: (value: string[]) => void;
  setSeats: (seats: any[]) => void;
}) => {
  if (params.selectedSeatIds.length === 0) {
    message.warning('Выберите места для назначения категории');
    return;
  }

  try {
    const values = await params.categoryForm.validateFields();
    params.setLoading(true);

    await ticketingService.bulkUpdateSeatsCategory(
      params.hallId,
      params.selectedSeatIds,
      values.category.toLowerCase(),
      rublesToKopecks(values.price),
    );

    message.success(`Категория успешно назначена для ${params.selectedSeatIds.length} мест`);
    params.setCategoryModalVisible(false);
    params.setSelectedSeatIds([]);
    params.categoryForm.resetFields();
    await refreshSeats({
      hallId: params.hallId,
      eventId: params.eventId,
      setSeats: params.setSeats,
      setLoading: params.setLoading,
    });
  } catch (error: any) {
    if (error?.errorFields) return;
    message.error(error?.message || 'Ошибка при назначении категории');
  } finally {
    params.setLoading(false);
  }
};

const saveEventSeatPricing = async (params: {
  eventId?: string;
  hallId: string;
  selectedSeatIds: string[];
  pricingForm: any;
  setLoading: (value: boolean) => void;
  setPricingModalVisible: (value: boolean) => void;
  setSelectedSeatIds: (value: string[]) => void;
  setSeats: (seats: any[]) => void;
}) => {
  if (!params.eventId) {
    message.info('Выберите событие для изменения цен');
    return;
  }
  if (params.selectedSeatIds.length === 0) {
    message.warning('Выберите места для изменения цены');
    return;
  }

  try {
    const values = await params.pricingForm.validateFields();
    params.setLoading(true);
    await ticketingService.updateSeatPricing(params.eventId, {
      seatIds: params.selectedSeatIds,
      price: rublesToKopecks(values.price),
    });
    message.success(`Цена обновлена для ${params.selectedSeatIds.length} мест`);
    params.setPricingModalVisible(false);
    params.setSelectedSeatIds([]);
    params.pricingForm.resetFields();
    await refreshSeats({
      hallId: params.hallId,
      eventId: params.eventId,
      setSeats: params.setSeats,
      setLoading: params.setLoading,
    });
  } catch (error: any) {
    if (error?.errorFields) return;
    message.error(error?.message || 'Ошибка при обновлении цен');
  } finally {
    params.setLoading(false);
  }
};

const buildEventSelectorProps = (params: {
  hall: Hall;
  events: EventOption[];
  eventsLoading: boolean;
  selectedEventId?: string;
  setSelectedEventId: (value: string) => void;
  setLoading: (value: boolean) => void;
  setSeats: (seats: any[]) => void;
}) => ({
  eventSelector: {
    events: params.events,
    selectedEventId: params.selectedEventId,
    eventsLoading: params.eventsLoading,
    onEventChange: (value: string) => {
      params.setSelectedEventId(value);
      refreshSeats({
        hallId: params.hall.id,
        eventId: value,
        setSeats: params.setSeats,
        setLoading: params.setLoading,
        silent: true,
      });
    },
  },
});

const buildPlanStatusProps = (params: {
  hall: Hall;
  seatingPlan: any;
  loading: boolean;
  planLoading: boolean;
  selectedEventId?: string;
  setLoading: (value: boolean) => void;
  setSeatingPlan: (plan: any) => void;
  setSeats: (seats: any[]) => void;
  setSeatingPlanModalVisible: (value: boolean) => void;
}) => ({
  planStatus: {
    planLoading: params.planLoading,
    seatingPlan: params.seatingPlan,
    loading: params.loading,
    onOpenPretix: () => {
      openPretix();
      params.setSeatingPlanModalVisible(true);
    },
    onFileChange: async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      await uploadPlanFromFile({
        hallId: params.hall.id,
        hallName: params.hall.name,
        file,
        eventId: params.selectedEventId,
        setLoading: params.setLoading,
        setSeatingPlan: params.setSeatingPlan,
        setSeats: params.setSeats,
      });
      event.target.value = '';
    },
    fileInputId: params.seatingPlan ? FILE_UPLOAD_UPDATE_ID : FILE_UPLOAD_ID,
  },
});

const buildHeaderActionsProps = (params: {
  hall: Hall;
  seatingPlan: any;
  seats: any[];
  viewMode: SeatsViewMode;
  selectedSeatIds: string[];
  loading: boolean;
  selectedEventId?: string;
  setViewMode: (value: SeatsViewMode) => void;
  setCategoryModalVisible: (value: boolean) => void;
  setPricingModalVisible: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  setSeats: (seats: any[]) => void;
}) => ({
  headerActions: {
    seatingPlanExists: Boolean(params.seatingPlan),
    seatsCount: params.seats.length,
    viewMode: params.viewMode,
    onViewModeChange: params.setViewMode,
    selectedSeatCount: params.selectedSeatIds.length,
    onAssignCategory: () => {
      if (params.selectedSeatIds.length === 0) {
        message.info('Выберите места для назначения категории');
        return;
      }
      params.setCategoryModalVisible(true);
    },
    onEditPricing: () => {
      if (!params.selectedEventId) {
        message.info('Выберите событие для изменения цен');
        return;
      }
      if (params.selectedSeatIds.length === 0) {
        message.info('Выберите места для изменения цены');
        return;
      }
      params.setPricingModalVisible(true);
    },
    onRefresh: () =>
      refreshSeats({
        hallId: params.hall.id,
        eventId: params.selectedEventId,
        setSeats: params.setSeats,
        setLoading: params.setLoading,
      }),
    loading: params.loading,
    pricingEnabled: Boolean(params.selectedEventId),
  },
});

const buildVisualViewProps = (params: {
  hall: Hall;
  seatingPlan: any;
  seats: any[];
  selectedEventId?: string;
  selectedSeatIds: string[];
  loading: boolean;
  setSelectedSeatIds: (value: string[]) => void;
  setLoading: (value: boolean) => void;
  setSeats: (seats: any[]) => void;
}) => ({
  visualView: {
    seatingPlan: params.seatingPlan,
    seats: params.seats,
    hallId: params.hall.id,
    selectedEventId: params.selectedEventId,
    selectedSeatIds: params.selectedSeatIds,
    onSeatSelect: params.setSelectedSeatIds,
    onSeatUpdate: () =>
      refreshSeats({
        hallId: params.hall.id,
        eventId: params.selectedEventId,
        setSeats: params.setSeats,
        setLoading: params.setLoading,
      }),
    onCreateSeats: () =>
      createSeatsFromPlan({
        hallId: params.hall.id,
        eventId: params.selectedEventId,
        setLoading: params.setLoading,
        setSeats: params.setSeats,
      }),
    loading: params.loading,
  },
});

const buildTableViewProps = (params: {
  seats: any[];
  selectedSeatIds: string[];
  setSelectedSeatIds: (value: string[]) => void;
}) => ({
  tableView: {
    seats: params.seats,
    selectedSeatIds: params.selectedSeatIds,
    onSelectionChange: params.setSelectedSeatIds,
  },
});

const buildPlanUploadModalProps = (params: {
  hall: Hall;
  seatingPlanModalVisible: boolean;
  seatingPlanJson: string;
  loading: boolean;
  selectedEventId?: string;
  setSeatingPlanJson: (value: string) => void;
  setSeatingPlanModalVisible: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  setSeatingPlan: (plan: any) => void;
  setSeats: (seats: any[]) => void;
}) => ({
  planUploadModal: {
    open: params.seatingPlanModalVisible,
    seatingPlanJson: params.seatingPlanJson,
    loading: params.loading,
    onChangeJson: params.setSeatingPlanJson,
    onCancel: () => {
      params.setSeatingPlanModalVisible(false);
      params.setSeatingPlanJson('');
    },
    onSubmit: () =>
      savePlanFromTextarea({
        hallId: params.hall.id,
        hallName: params.hall.name,
        seatingPlanJson: params.seatingPlanJson,
        eventId: params.selectedEventId,
        setLoading: params.setLoading,
        setSeatingPlanJson: params.setSeatingPlanJson,
        setSeatingPlanModalVisible: params.setSeatingPlanModalVisible,
        setSeatingPlan: params.setSeatingPlan,
        setSeats: params.setSeats,
      }),
  },
});

const buildCategoryModalProps = (params: {
  hall: Hall;
  selectedSeatIds: string[];
  categoryModalVisible: boolean;
  loading: boolean;
  selectedEventId?: string;
  categoryForm: any;
  setCategoryModalVisible: (value: boolean) => void;
  setSelectedSeatIds: (value: string[]) => void;
  setLoading: (value: boolean) => void;
  setSeats: (seats: any[]) => void;
}) => ({
  categoryModal: {
    open: params.categoryModalVisible,
    selectedSeatCount: params.selectedSeatIds.length,
    loading: params.loading,
    form: params.categoryForm,
    onCancel: () => {
      params.setCategoryModalVisible(false);
      params.categoryForm.resetFields();
    },
    onSubmit: () =>
      saveCategoryForSeats({
        hallId: params.hall.id,
        selectedSeatIds: params.selectedSeatIds,
        eventId: params.selectedEventId,
        categoryForm: params.categoryForm,
        setLoading: params.setLoading,
        setCategoryModalVisible: params.setCategoryModalVisible,
        setSelectedSeatIds: params.setSelectedSeatIds,
        setSeats: params.setSeats,
      }),
  },
});

const buildPricingModalProps = (params: {
  hall: Hall;
  selectedSeatIds: string[];
  selectedEventId?: string;
  pricingModalVisible: boolean;
  loading: boolean;
  pricingForm: any;
  setPricingModalVisible: (value: boolean) => void;
  setSelectedSeatIds: (value: string[]) => void;
  setLoading: (value: boolean) => void;
  setSeats: (seats: any[]) => void;
}) => ({
  pricingModal: {
    open: params.pricingModalVisible,
    selectedSeatCount: params.selectedSeatIds.length,
    loading: params.loading,
    form: params.pricingForm,
    onCancel: () => {
      params.setPricingModalVisible(false);
      params.pricingForm.resetFields();
    },
    onSubmit: () =>
      saveEventSeatPricing({
        eventId: params.selectedEventId,
        hallId: params.hall.id,
        selectedSeatIds: params.selectedSeatIds,
        pricingForm: params.pricingForm,
        setLoading: params.setLoading,
        setPricingModalVisible: params.setPricingModalVisible,
        setSelectedSeatIds: params.setSelectedSeatIds,
        setSeats: params.setSeats,
      }),
  },
});

const buildViewProps = (params: {
  hall: Hall;
  seats: any[];
  seatingPlan: any;
  loading: boolean;
  planLoading: boolean;
  events: EventOption[];
  eventsLoading: boolean;
  selectedEventId?: string;
  viewMode: SeatsViewMode;
  selectedSeatIds: string[];
  seatingPlanModalVisible: boolean;
  seatingPlanJson: string;
  categoryModalVisible: boolean;
  pricingModalVisible: boolean;
  categoryForm: any;
  pricingForm: any;
  onBack: () => void;
  setSelectedEventId: (value: string) => void;
  setViewMode: (value: SeatsViewMode) => void;
  setSelectedSeatIds: (value: string[]) => void;
  setCategoryModalVisible: (value: boolean) => void;
  setPricingModalVisible: (value: boolean) => void;
  setSeatingPlanModalVisible: (value: boolean) => void;
  setSeatingPlanJson: (value: string) => void;
  setLoading: (value: boolean) => void;
  setSeatingPlan: (plan: any) => void;
  setSeats: (seats: any[]) => void;
}) => ({
  hallName: params.hall.name,
  onBack: params.onBack,
  viewMode: params.viewMode,
  ...buildEventSelectorProps(params),
  ...buildPlanStatusProps(params),
  ...buildHeaderActionsProps(params),
  ...buildVisualViewProps(params),
  ...buildTableViewProps(params),
  ...buildPlanUploadModalProps(params),
  ...buildCategoryModalProps(params),
  ...buildPricingModalProps(params),
});

const SeatsManagementClient: FC<Props> = ({ hall, initialSeats }) => {
  const router = useRouter();
  const [seats, setSeats] = useState(initialSeats);
  const [loading, setLoading] = useState(false);
  const [seatingPlanModalVisible, setSeatingPlanModalVisible] = useState(false);
  const [seatingPlanJson, setSeatingPlanJson] = useState('');
  const [seatingPlan, setSeatingPlan] = useState<any>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [events, setEvents] = useState<EventOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(undefined);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<SeatsViewMode>('visual');
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [categoryForm] = Form.useForm();
  const [pricingModalVisible, setPricingModalVisible] = useState(false);
  const [pricingForm] = Form.useForm();

  useEffect(() => {
    loadInitialData({
      hallId: hall.id,
      selectedEventId,
      setEvents,
      setSelectedEventId,
      setEventsLoading,
      setPlanLoading,
      setSeatingPlan,
    });
  }, [hall.id]);

  useEffect(() => {
    if (!selectedEventId) {
      return;
    }
    refreshSeats({
      hallId: hall.id,
      eventId: selectedEventId,
      setSeats,
      setLoading,
      silent: true,
    });
  }, [hall.id, selectedEventId]);

  useEffect(() => {
    setViewMode(resolveDefaultViewMode(seatingPlan, seats.length));
  }, [seatingPlan, seats.length]);

  const viewProps = buildViewProps({
    hall,
    seats,
    seatingPlan,
    loading,
    planLoading,
    events,
    eventsLoading,
    selectedEventId,
    viewMode,
    selectedSeatIds,
    seatingPlanModalVisible,
    seatingPlanJson,
    categoryModalVisible,
    pricingModalVisible,
    categoryForm,
    pricingForm,
    onBack: () => router.back(),
    setSelectedEventId,
    setViewMode,
    setSelectedSeatIds,
    setCategoryModalVisible,
    setPricingModalVisible,
    setSeatingPlanModalVisible,
    setSeatingPlanJson,
    setLoading,
    setSeatingPlan,
    setSeats,
  });

  return <SeatsManagementView {...viewProps} />;
};

export default SeatsManagementClient;
