import { ReactNode } from 'react';
import { Space, Tag, Typography } from 'antd';
import { CalendarOutlined, TagOutlined, StarOutlined } from '@ant-design/icons';

const { Text } = Typography;

export interface CommonRecord {
  id: string;
  name: string;
  description?: string;
  category?: string;
  tags?: string[];
  isActive?: boolean;
  isPopular?: boolean;
  rating?: number;
  price?: number;
  startDate?: string;
  schedules?: Array<{ startDate?: string | Date }>;
}

export const renderNameWithTags = (record: CommonRecord): ReactNode => (
  <div>
    <div style={{ fontWeight: 500, marginBottom: 4 }}>{record.name}</div>
    {record.description && (
      <Text type="secondary" style={{ fontSize: '12px' }}>
        {record.description.length > 100 ? `${record.description.substring(0, 100)}...` : record.description}
      </Text>
    )}
    {record.tags && record.tags.length > 0 && (
      <div style={{ marginTop: 8 }}>
        {record.tags.slice(0, 3).map((tag, index) => (
          <Tag key={index} icon={<TagOutlined />}>{tag}</Tag>
        ))}
        {record.tags.length > 3 && <Tag>+{record.tags.length - 3}</Tag>}
      </div>
    )}
  </div>
);

export const renderCategory = (category?: string): ReactNode => category || 'Не указана';

export const renderStatus = (isActive?: boolean): ReactNode => (
  <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Активно' : 'Неактивно'}</Tag>
);

export const renderRating = (rating?: number): ReactNode => (
  <Space>
    <StarOutlined style={{ color: '#faad14' }} />
    <Text>{(rating ?? 0).toFixed(1)}</Text>
  </Space>
);

export const renderSchedules = (record: CommonRecord): ReactNode => {
  if (record.schedules && Array.isArray(record.schedules) && record.schedules.length > 0) {
    const dates = record.schedules
      .map((schedule) => {
        const date = schedule.startDate ? new Date(schedule.startDate) : null;
        return date ? date.toLocaleDateString('ru-RU') : null;
      })
      .filter((d): d is string => d !== null)
      .sort();
    const uniqueDates = Array.from(new Set(dates));
    return (
      <div>
        {uniqueDates.map((date, index) => (
          <Tag key={index} icon={<CalendarOutlined />} style={{ marginBottom: 4 }}>
            {date}
          </Tag>
        ))}
      </div>
    );
  }
  if (record.startDate) {
    return (
      <Tag icon={<CalendarOutlined />}>
        {new Date(record.startDate).toLocaleDateString('ru-RU')}
      </Tag>
    );
  }
  return <Text type="secondary">Не указана</Text>;
};
