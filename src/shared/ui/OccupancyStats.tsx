import { FC } from 'react';
import { Button, Card, Col, Row, Statistic } from 'antd';
import { HomeOutlined, ReloadOutlined } from '@ant-design/icons';

interface OccupancyStatsData {
  totalSeats?: number;
  available?: number;
  reserved?: number;
  occupied?: number;
}

interface OccupancyStatsProps {
  data?: OccupancyStatsData | null;
  loading?: boolean;
  onRefresh?: () => void;
  showRefresh?: boolean;
}

export const OccupancyStats: FC<OccupancyStatsProps> = ({ data, loading = false, onRefresh, showRefresh = true }) => {
  if (!data) {
    return null;
  }

  return (
    <Card className="glass-card" style={{ marginBottom: '24px' }}>
      <Row gutter={16}>
        <Col xs={24} sm={6}>
          <Statistic title="Всего мест" value={data.totalSeats} prefix={<HomeOutlined />} valueStyle={{ color: 'white' }} />
        </Col>
        <Col xs={24} sm={6}>
          <Statistic title="Свободно" value={data.available} valueStyle={{ color: '#52c41a' }} />
        </Col>
        <Col xs={24} sm={6}>
          <Statistic title="Зарезервировано" value={data.reserved} valueStyle={{ color: '#faad14' }} />
        </Col>
        <Col xs={24} sm={6}>
          <Statistic title="Занято" value={data.occupied} valueStyle={{ color: '#ff4d4f' }} />
        </Col>
      </Row>
      {showRefresh && onRefresh && (
        <div style={{ marginTop: '16px' }}>
          <Button icon={<ReloadOutlined />} onClick={onRefresh} loading={loading}>
            Обновить рассадку
          </Button>
        </div>
      )}
    </Card>
  );
};
