import { FC } from 'react';
import { Button, Card, Space, Typography } from 'antd';
import { ClockCircleOutlined, HomeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { TicketingEvent, TicketingSchedule } from '@/shared/api/ticketing.types';
import styles from '@/app/ticketing/cashier/page.module.css';

const { Title, Text } = Typography;

interface EventCardProps {
  event: TicketingEvent;
  schedules: TicketingSchedule[];
  onSelectSchedule: (eventId: string, scheduleId: string) => void;
}

export const EventCard: FC<EventCardProps> = ({ event, schedules, onSelectSchedule }) => (
  <Card className={styles.eventCard} hoverable style={{ marginBottom: '16px' }}>
    <div className={styles.eventCardContent}>
      <div className={styles.eventHeader}>
        <Title level={4} style={{ margin: 0, color: 'white' }}>
          {event.name}
        </Title>
        {event.hall && (
          <div style={{ marginTop: '8px' }}>
            <HomeOutlined style={{ marginRight: '8px', color: 'rgba(255, 255, 255, 0.7)' }} />
            <Text style={{ color: 'rgba(255, 255, 255, 0.7)' }}>{event.hall.name}</Text>
          </div>
        )}
      </div>
      {event.description && (
        <Text
          style={{
            color: 'rgba(255, 255, 255, 0.6)',
            display: 'block',
            marginTop: '8px',
            marginBottom: '12px',
          }}
          ellipsis
        >
          {event.description.replace(/<[^>]*>/g, '').substring(0, 150)}
        </Text>
      )}
      <div className={styles.schedulesContainer}>
        <Text strong style={{ display: 'block', marginBottom: '8px', color: 'white' }}>
          Время проведения:
        </Text>
        <Space wrap>
          {schedules.map((schedule) => {
            const startDate = dayjs(schedule.startDate);
            const endDate = schedule.endDate ? dayjs(schedule.endDate) : startDate.add(schedule.duration || 60, 'minute');
            const timeLabel = `${startDate.format('HH:mm')} - ${endDate.format('HH:mm')}`;
            return (
              <Button
                key={schedule.id}
                type="primary"
                icon={<ClockCircleOutlined />}
                onClick={() => onSelectSchedule(event.id, schedule.id)}
                className={styles.scheduleButton}
              >
                {timeLabel}
              </Button>
            );
          })}
        </Space>
      </div>
    </div>
  </Card>
);
