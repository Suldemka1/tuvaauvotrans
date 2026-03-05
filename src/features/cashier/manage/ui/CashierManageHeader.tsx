import { FC } from 'react';
import { Button, Typography } from 'antd';
import { ArrowLeftOutlined, UserOutlined } from '@ant-design/icons';
import styles from './cashier-manage.module.css';

const { Title, Text } = Typography;

interface CashierManageHeaderProps {
  eventName?: string;
  onBack: () => void;
}

export const CashierManageHeader: FC<CashierManageHeaderProps> = ({ eventName, onBack }) => (
  <div className={styles.header}>
    <Button icon={<ArrowLeftOutlined />} onClick={onBack} style={{ marginBottom: '16px' }}>
      Назад к списку мероприятий
    </Button>
    <Title level={2} style={{ color: 'white', marginBottom: '8px' }}>
      <UserOutlined /> Касса
    </Title>
    <Text className={styles.subtitle}>{eventName ?? 'Загрузка данных...'}</Text>
  </div>
);
