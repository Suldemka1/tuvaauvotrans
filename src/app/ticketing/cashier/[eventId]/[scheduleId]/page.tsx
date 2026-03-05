'use client';

import { FC, useEffect } from 'react';
import { Alert, Empty, message, Space, Spin } from 'antd';
import { useParams, useRouter } from 'next/navigation';
import { CashierManageHeader } from '@/features/cashier/manage/ui/CashierManageHeader';
import { CashierManageStats } from '@/features/cashier/manage/ui/CashierManageStats';
import { CashierManageSeating } from '@/features/cashier/manage/ui/CashierManageSeating';
import { useCashierManage } from '@/features/cashier/manage/model/useCashierManage';

const CashierManagePage: FC = () => {
  const router = useRouter();
  const params = useParams<{ eventId: string; scheduleId: string }>();
  const eventId = Array.isArray(params?.eventId) ? params.eventId[0] : params?.eventId;
  const scheduleId = Array.isArray(params?.scheduleId) ? params.scheduleId[0] : params?.scheduleId;

  const { event, occupancy, seatingPlan, hallId, tickets, isLoading, error, refreshAll, refreshOccupancy } = useCashierManage({
    eventId,
    scheduleId,
  });

  useEffect(() => {
    if (error) {
      message.error('Ошибка при загрузке данных события');
    }
  }, [error]);

  const handleBackToList = (): void => {
    router.push('/ticketing/cashier');
  };

  if (!eventId || !scheduleId) {
    return (
      <div style={{ padding: '16px' }}>
        <Alert message="Некорректный адрес" description="Не указан eventId или scheduleId." type="error" showIcon />
      </div>
    );
  }

  if (isLoading && !event) {
    return (
      <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ padding: '40px' }}>
        <Alert message="Событие не найдено" type="error" showIcon />
      </div>
    );
  }

  if (!hallId) {
    return (
      <div style={{ padding: '40px' }}>
        <Alert message="Зал не указан" description="У выбранного мероприятия не указан зал." type="warning" showIcon />
      </div>
    );
  }

  return (
    <div style={{ padding: '16px' }}>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <CashierManageHeader eventName={event?.name} onBack={handleBackToList} />

        <CashierManageStats occupancy={occupancy} loading={isLoading} onRefresh={refreshOccupancy} />

        {seatingPlan && occupancy ? (
          <CashierManageSeating
            seatingPlan={seatingPlan}
            occupancy={occupancy}
            tickets={tickets}
            eventId={eventId}
            scheduleId={scheduleId}
            hallId={hallId}
            onSeatUpdate={refreshAll}
          />
        ) : (
          <Empty description="План рассадки не найден" />
        )}
      </Space>
    </div>
  );
};

export default CashierManagePage;
