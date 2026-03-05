import { FC } from 'react';
import { DatePicker, Input, Space, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { CashierDateRange } from '../model/types';

const { RangePicker } = DatePicker;
const { Text } = Typography;

interface CashierFiltersProps {
  searchQuery: string;
  dateRange: CashierDateRange;
  onSearchChange: (value: string) => void;
  onDateChange: (range: CashierDateRange) => void;
}

export const CashierFilters: FC<CashierFiltersProps> = ({
  searchQuery,
  dateRange,
  onSearchChange,
  onDateChange,
}) => (
  <Space direction="vertical" style={{ width: '100%' }} size="large">
    <div>
      <Text strong style={{ display: 'block', marginBottom: '8px', color: 'white' }}>
        Поиск по названию:
      </Text>
      <Input
        prefix={<SearchOutlined />}
        placeholder="Введите название мероприятия"
        size="large"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        allowClear
      />
    </div>
    <div>
      <Text strong style={{ display: 'block', marginBottom: '8px', color: 'white' }}>
        Фильтр по датам:
      </Text>
      <RangePicker
        size="large"
        style={{ width: '100%', maxWidth: '400px' }}
        format="DD.MM.YYYY"
        placeholder={['Начало периода', 'Конец периода']}
        value={dateRange}
        onChange={onDateChange}
        allowClear
      />
    </div>
  </Space>
);
