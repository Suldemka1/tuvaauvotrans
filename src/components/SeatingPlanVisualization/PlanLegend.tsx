import { FC } from 'react';
import { Space } from 'antd';

const LegendItem: FC<{ color: string; label: string }> = ({ color, label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
    <div
      style={{
        width: '16px',
        height: '16px',
        backgroundColor: color,
        border: '1px solid #333',
        borderRadius: '2px',
      }}
    />
    <span style={{ fontSize: '11px' }}>{label}</span>
  </div>
);

const PlanLegend: FC = () => (
  <div
    style={{
      width: '100%',
      backgroundColor: '#1e3a8a',
      color: '#ffffff',
      padding: '12px 16px',
      borderRadius: '6px',
      boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
    }}
  >
    <div style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '12px' }}>
      Легенда:
    </div>
    <Space direction="horizontal" size="large" wrap>
      <LegendItem color="#52c41a" label="Доступно" />
      <LegendItem color="#faad14" label="Забронировано" />
      <LegendItem color="#ff4d4f" label="Занято" />
      <LegendItem color="#8c8c8c" label="Заблокировано" />
    </Space>
  </div>
);

export default PlanLegend;
