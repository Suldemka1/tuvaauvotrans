import { FC, ReactNode } from 'react';
import { Card, Space, Typography } from 'antd';
import { BackButton } from '@/shared/ui/BackButton';

const { Title, Text } = Typography;

interface AdminFormLayoutProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  children: ReactNode;
}

export const AdminFormLayout: FC<AdminFormLayoutProps> = ({ title, subtitle, onBack, children }) => (
  <div style={{ padding: '24px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
      <div>
        <Title level={2} style={{ margin: 0, marginBottom: 8 }}>
          {title}
        </Title>
        {subtitle && <Text type="secondary">{subtitle}</Text>}
      </div>
      <BackButton onClick={onBack} />
    </div>
    <Card className="glass-card">
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {children}
      </Space>
    </Card>
  </div>
);
