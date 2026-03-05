import { FC } from 'react';
import { Button, Card, Select, Space, Typography } from 'antd';
import { FileTextOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { EventOption } from './types';

const { Text } = Typography;

type EventSelectorCardProps = {
  events: EventOption[];
  selectedEventId?: string;
  eventsLoading: boolean;
  onEventChange: (eventId: string) => void;
};

const EventSelectorCard: FC<EventSelectorCardProps> = ({
  events,
  selectedEventId,
  eventsLoading,
  onEventChange,
}) => {
  const router = useRouter();

  return (
    <Card className="glass-card" style={{ marginBottom: '24px' }}>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <div>
          <Text strong style={{ color: 'white', marginRight: '12px' }}>
            Выберите событие:
          </Text>
          <Select
            style={{ width: '400px' }}
            placeholder="Выберите событие для управления билетами"
            value={selectedEventId}
            onChange={onEventChange}
            loading={eventsLoading}
            notFoundContent={eventsLoading ? 'Загрузка...' : 'Нет событий для этого зала'}
          >
            {events.map((event) => (
              <Select.Option key={event.id} value={event.id}>
                {event.name || event.title}{' '}
                {event.date ? `(${new Date(event.date).toLocaleDateString('ru-RU')})` : ''}
              </Select.Option>
            ))}
          </Select>
        </div>
        {selectedEventId && (
          <Space>
            <Button
              type="primary"
              icon={<FileTextOutlined />}
              onClick={() => router.push(`/ticketing/tickets?eventId=${selectedEventId}`)}
            >
              Просмотр билетов
            </Button>
            <Button
              type="default"
              icon={<ShoppingCartOutlined />}
              onClick={() => router.push(`/ticketing/orders?eventId=${selectedEventId}`)}
            >
              Просмотр заказов
            </Button>
          </Space>
        )}
      </Space>
    </Card>
  );
};

export default EventSelectorCard;
