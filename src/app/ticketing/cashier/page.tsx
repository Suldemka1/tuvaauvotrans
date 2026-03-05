'use client';

import { FC, useEffect } from 'react';
import { Card, Spin, message, Typography, Space, Empty } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { CashierFilters } from '@/features/cashier/ui/CashierFilters';
import { CashierDateSection } from '@/features/cashier/ui/CashierDateSection';
import { useCashierFiltersStore } from '@/features/cashier/model/useCashierFilters';
import { useCashierEvents } from '@/features/cashier/model/useCashierEvents';

const { Title, Text } = Typography;

dayjs.locale('ru');

const CashierPage: FC = () => {
  const router = useRouter();
  const { searchQuery, selectedDateRange, setSearchQuery, setSelectedDateRange } = useCashierFiltersStore();
  const { groupedEvents, isLoading, error } = useCashierEvents({ searchQuery, selectedDateRange });
  useEffect(() => {
    if (error) {
      message.error('Ошибка при загрузке событий');
    }
  }, [error]);
  const handleEventScheduleClick = (eventId: string, scheduleId: string): void => {
    router.push(`/ticketing/cashier/${eventId}/${scheduleId}`);
  };
  return (
    <div style={{ padding: '16px' }}>
      <div style={{ marginBottom: '32px' }}>
        <Title level={2} style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>
          <UserOutlined /> Касса
        </Title>
        <Text style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
          Выберите мероприятие и время проведения
        </Text>
      </div>
      <Card className="glass-card" style={{ marginBottom: '24px' }}>
        <CashierFilters
          searchQuery={searchQuery}
          dateRange={selectedDateRange}
          onSearchChange={setSearchQuery}
          onDateChange={setSelectedDateRange}
        />
      </Card>
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
          <Spin size="large" />
        </div>
      ) : groupedEvents.length === 0 ? (
        <Empty description="Мероприятия не найдены" />
      ) : (
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {groupedEvents.map((group) => (
            <CashierDateSection key={group.dateKey} group={group} onSelectSchedule={handleEventScheduleClick} />
          ))}
        </Space>
      )}
    </div>
  );
};

export default CashierPage;
