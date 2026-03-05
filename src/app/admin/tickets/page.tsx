'use client';

import { FC } from 'react';
import { Card, Typography, Empty } from 'antd';

const { Title } = Typography;

const TicketsPage: FC = () => {
  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Title level={2}>Билеты</Title>
      </div>

      <Card>
        <Empty description="Управление билетами будет реализовано в следующей версии" />
      </Card>
    </div>
  );
};

export default TicketsPage;

