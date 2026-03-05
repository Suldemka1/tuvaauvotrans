import { FC, useState } from 'react';
import { Card, Empty, Typography, Radio, Space } from 'antd';
import SeatingPlanVisualization from '@/components/SeatingPlanVisualization';
import { SeatingPlanModel, Seat } from '@/models';
import { Ticket } from '@/models/Ticket';
import { CashierManageOccupancy, CashierManageSeatingPlan } from '../model/types';
import { mapOccupancySeatsToModel } from '../lib/normalizeSeat';
import styles from './cashier-manage.module.css';

const { Title, Text } = Typography;

interface CashierManageSeatingProps {
  seatingPlan?: CashierManageSeatingPlan | null;
  occupancy?: CashierManageOccupancy | null;
  tickets?: Ticket[];
  eventId: string;
  scheduleId: string;
  hallId?: string;
  onSeatUpdate: () => void;
}

export const CashierManageSeating: FC<CashierManageSeatingProps> = ({
  seatingPlan,
  occupancy,
  tickets,
  eventId,
  scheduleId,
  hallId,
  onSeatUpdate,
}) => {
  const [viewMode, setViewMode] = useState<'plan' | 'table'>('plan');
  if (!seatingPlan || !occupancy || !hallId) {
    return <Empty description="План рассадки не найден" />;
  }

  const seats = mapOccupancySeatsToModel(occupancy, hallId, tickets, scheduleId) as Seat[];

  return (
    <Card className="glass-card">
      <Space align="center" style={{ width: '100%', justifyContent: 'space-between', marginBottom: '8px' }}>
        <Title level={4} style={{ marginBottom: 0, color: 'white' }}>
          Интерактивный зал
        </Title>
        <Radio.Group
          value={viewMode}
          onChange={(e) => setViewMode(e.target.value)}
          optionType="button"
          buttonStyle="solid"
          size="small"
        >
          <Radio.Button value="plan">План</Radio.Button>
          <Radio.Button value="table">Таблица</Radio.Button>
        </Radio.Group>
      </Space>
      <Text style={{ color: 'rgba(255, 255, 255, 0.85)', display: 'block', marginBottom: '12px' }}>
        Кликните на свободное место, чтобы добавить зрителя
      </Text>
      <SeatingPlanVisualization
        seatingPlan={SeatingPlanModel.fromJson({
          ...seatingPlan,
          data: seatingPlan.planData || seatingPlan.data,
        })}
        seats={seats}
        hallId={hallId}
        eventId={eventId}
        scheduleId={scheduleId}
        onSeatUpdate={onSeatUpdate}
        cashierMode
        viewMode={viewMode}
      />
    </Card>
  );
};
