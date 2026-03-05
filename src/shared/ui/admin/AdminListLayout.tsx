import { FC, ReactNode } from 'react';
import Link from 'next/link';
import { Button, Card, Col, Input, Row, Space, Typography } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import styles from './admin-list.module.css';

const { Title, Text } = Typography;
const { Search } = Input;

export interface AdminStatItem {
  title: string;
  value: number;
  icon?: ReactNode;
  valueStyle?: React.CSSProperties;
}

interface AdminListLayoutProps {
  title: string;
  subtitle?: string;
  addHref: string;
  addLabel: string;
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  stats?: AdminStatItem[];
  children: ReactNode;
}

export const AdminListLayout: FC<AdminListLayoutProps> = ({
  title,
  subtitle,
  addHref,
  addLabel,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  stats = [],
  children,
}) => (
  <div className={styles.container}>
    <div className={styles.header}>
      <Row gutter={[16, 16]} justify="space-between" align="middle">
        <Col>
          <Title level={2} className={styles.title}>{title}</Title>
          {subtitle && <Text className={styles.subtitle}>{subtitle}</Text>}
        </Col>
        <Col>
          <Link href={addHref}>
            <Button type="primary" icon={<PlusOutlined />} size="large">
              {addLabel}
            </Button>
          </Link>
        </Col>
      </Row>
    </div>

    <Card className="glass-card" style={{ marginBottom: '24px' }}>
      <Search
        placeholder={searchPlaceholder}
        allowClear
        enterButton={<SearchOutlined />}
        size="large"
        value={searchValue}
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </Card>

    {stats.length > 0 && (
      <Row gutter={16} style={{ marginBottom: '24px' }} align="stretch">
        {stats.map((item) => (
          <Col xs={24} sm={8} key={item.title} style={{ height: '100%' }}>
            <Card className="glass-card" style={{ height: '100%', display: 'flex', alignItems: 'center' }}>
              <Space>
                {item.icon}
                <div>
                  <Text className={styles.statTitle}>{item.title}</Text>
                  <Title level={4} style={item.valueStyle}>{item.value}</Title>
                </div>
              </Space>
            </Card>
          </Col>
        ))}
      </Row>
    )}

    <Card className="glass-card">{children}</Card>
  </div>
);
