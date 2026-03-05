import { FC } from 'react';
import { Card, Typography } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';
import { CashierDateGroup } from '../model/types';
import { CashierEventCard } from './CashierEventCard';
import styles from '@/app/ticketing/cashier/page.module.css';

const { Title } = Typography;

interface CashierDateSectionProps {
  group: CashierDateGroup;
  onSelectSchedule: (eventId: string, scheduleId: string) => void;
}

export const CashierDateSection: FC<CashierDateSectionProps> = ({ group, onSelectSchedule }) => (
  <Card className="glass-card">
    <Title level={3} style={{ color: 'white', marginBottom: '16px' }}>
      <CalendarOutlined /> {group.displayDate}
    </Title>
    <div className={styles.eventsGrid}>
      {group.items.map(({ event, schedules }) => (
        <CashierEventCard
          key={event.id}
          event={event}
          schedules={schedules}
          onSelectSchedule={onSelectSchedule}
        />
      ))}
    </div>
  </Card>
);
