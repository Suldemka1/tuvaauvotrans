import { FC } from 'react';
import { Button, Typography } from 'antd';
import { ArrowLeftOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import Link from 'next/link';

const { Title } = Typography;

interface PurchaseHeaderProps {
  eventId: string;
  eventName?: string;
}

export const PurchaseHeader: FC<PurchaseHeaderProps> = ({ eventId, eventName }) => (
  <div>
    <Link href={`/events/${eventId}`}>
      <Button icon={<ArrowLeftOutlined />} type="text" style={{ marginBottom: '16px' }}>
        Назад к событию
      </Button>
    </Link>
    <Title level={2}>
      <ShoppingCartOutlined /> Покупка билетов
    </Title>
    {eventName && (
      <Title level={4} style={{ marginTop: '8px', color: 'rgba(255, 255, 255, 0.7)' }}>
        {eventName}
      </Title>
    )}
  </div>
);
