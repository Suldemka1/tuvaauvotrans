import { FC } from 'react';
import { Card, Select, Typography } from 'antd';

const { Title } = Typography;

export interface ScheduleItem {
  id: string;
  startDate: string | Date;
  endDate?: string | Date;
  duration?: number;
}

interface ScheduleSelectProps {
  schedules?: ScheduleItem[];
  selectedId?: string;
  onChange: (id: string) => void;
  title?: string;
}

export const ScheduleSelect: FC<ScheduleSelectProps> = ({ schedules, selectedId, onChange, title = 'Выберите дату и время проведения' }) => {
  if (!schedules || schedules.length === 0) {
    return null;
  }

  return (
    <Card>
      <Title level={5} style={{ marginBottom: '12px' }}>
        {title}
      </Title>
      <Select
        value={selectedId}
        onChange={onChange}
        style={{ width: '100%', maxWidth: '400px' }}
        size="large"
        placeholder="Выберите расписание"
        disabled={schedules.length === 1}
      >
        {schedules.map((schedule) => {
          const startDate = new Date(schedule.startDate);
          const endDate = schedule.endDate
            ? new Date(schedule.endDate)
            : new Date(startDate.getTime() + (schedule.duration || 60) * 60000);
          return (
            <Select.Option key={schedule.id} value={schedule.id}>
              {startDate.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}{' '}
              в {startDate.toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })}
              {' - '}
              {endDate.toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Select.Option>
          );
        })}
      </Select>
    </Card>
  );
};
