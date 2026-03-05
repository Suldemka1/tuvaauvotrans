import { FC } from 'react';
import { Button, Radio, Space } from 'antd';
import { AppstoreOutlined, DollarOutlined, EditOutlined, ReloadOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { SeatsViewMode } from './types';

type SeatsHeaderActionsProps = {
  seatingPlanExists: boolean;
  seatsCount: number;
  viewMode: SeatsViewMode;
  onViewModeChange: (viewMode: SeatsViewMode) => void;
  selectedSeatCount: number;
  onAssignCategory: () => void;
  onEditPricing: () => void;
  onRefresh: () => void;
  loading: boolean;
  pricingEnabled: boolean;
};

const SeatsHeaderActions: FC<SeatsHeaderActionsProps> = ({
  seatingPlanExists,
  seatsCount,
  viewMode,
  onViewModeChange,
  selectedSeatCount,
  onAssignCategory,
  onEditPricing,
  onRefresh,
  loading,
  pricingEnabled,
}) => (
  <Space>
    {(seatingPlanExists || seatsCount > 0) && (
      <Radio.Group
        value={viewMode}
        onChange={(event) => onViewModeChange(event.target.value)}
        buttonStyle="solid"
        size="middle"
      >
        <Radio.Button value="visual" disabled={!seatingPlanExists}>
          <AppstoreOutlined /> Схема рассадки
        </Radio.Button>
        <Radio.Button value="table" disabled={seatsCount === 0}>
          <UnorderedListOutlined /> Список
        </Radio.Button>
      </Radio.Group>
    )}
    {seatsCount > 0 && (
      <Button
        type="default"
        icon={<EditOutlined />}
        onClick={onAssignCategory}
        disabled={selectedSeatCount === 0}
      >
        Назначить категорию ({selectedSeatCount})
      </Button>
    )}
    {pricingEnabled && (
      <Button
        type="default"
        icon={<DollarOutlined />}
        onClick={onEditPricing}
        disabled={selectedSeatCount === 0}
      >
        Изменить цену ({selectedSeatCount})
      </Button>
    )}
    <Button icon={<ReloadOutlined />} onClick={onRefresh} loading={loading}>
      Обновить
    </Button>
  </Space>
);

export default SeatsHeaderActions;
