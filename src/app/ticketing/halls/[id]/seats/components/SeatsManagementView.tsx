import { FC, ChangeEvent } from 'react';
import { Button, Card, Space, Typography } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import EventSelectorCard from './EventSelectorCard';
import PlanStatusCard from './PlanStatusCard';
import SeatsHeaderActions from './SeatsHeaderActions';
import SeatsVisualView from './SeatsVisualView';
import SeatsTableView from './SeatsTableView';
import PlanUploadModal from './PlanUploadModal';
import CategoryModal from './CategoryModal';
import SeatPricingModal from './SeatPricingModal';
import { SeatsViewMode } from './types';

const { Title } = Typography;

type SeatsManagementViewProps = {
  hallName: string;
  onBack: () => void;
  eventSelector: {
    events: any[];
    selectedEventId?: string;
    eventsLoading: boolean;
    onEventChange: (value: string) => void;
  };
  planStatus: {
    planLoading: boolean;
    seatingPlan: any;
    loading: boolean;
    onOpenPretix: () => void;
    onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
    fileInputId: string;
  };
  headerActions: {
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
  viewMode: SeatsViewMode;
  visualView: {
    seatingPlan: any;
    seats: any[];
    hallId: string;
    selectedEventId?: string;
    selectedSeatIds: string[];
    onSeatSelect: (seatIds: string[]) => void;
    onSeatUpdate: () => void;
    onCreateSeats: () => void;
    loading: boolean;
  };
  tableView: {
    seats: any[];
    selectedSeatIds: string[];
    onSelectionChange: (seatIds: string[]) => void;
  };
  planUploadModal: {
    open: boolean;
    seatingPlanJson: string;
    loading: boolean;
    onChangeJson: (value: string) => void;
    onCancel: () => void;
    onSubmit: () => void;
  };
  categoryModal: {
    open: boolean;
    selectedSeatCount: number;
    loading: boolean;
    form: any;
    onCancel: () => void;
    onSubmit: () => void;
  };
  pricingModal: {
    open: boolean;
    selectedSeatCount: number;
    loading: boolean;
    form: any;
    onCancel: () => void;
    onSubmit: () => void;
  };
};

const SeatsPageHeader: FC<{ hallName: string; onBack: () => void }> = ({ hallName, onBack }) => (
  <div className="mb-8">
    <Space>
      <Button icon={<ArrowLeftOutlined />} onClick={onBack} type="text" style={{ color: 'white' }}>
        Назад
      </Button>
      <Title level={2} style={{ color: 'white', margin: 0 }}>
        Управление местами: {hallName}
      </Title>
    </Space>
  </div>
);

const SeatsContentCard: FC<{
  headerActions: SeatsManagementViewProps['headerActions'];
  viewMode: SeatsViewMode;
  visualView: SeatsManagementViewProps['visualView'];
  tableView: SeatsManagementViewProps['tableView'];
}> = ({ headerActions, viewMode, visualView, tableView }) => (
  <Card className="glass-card">
    <div className="mb-4 flex justify-between items-center">
      <Title level={4} style={{ margin: 0 }}>
        Места в зале ({headerActions.seatsCount})
      </Title>
      <SeatsHeaderActions {...headerActions} />
    </div>
    {viewMode === 'visual' ? <SeatsVisualView {...visualView} /> : <SeatsTableView {...tableView} />}
  </Card>
);

const SeatsModals: FC<{
  planUploadModal: SeatsManagementViewProps['planUploadModal'];
  categoryModal: SeatsManagementViewProps['categoryModal'];
  pricingModal: SeatsManagementViewProps['pricingModal'];
}> = ({ planUploadModal, categoryModal, pricingModal }) => (
  <>
    <PlanUploadModal {...planUploadModal} />
    <CategoryModal {...categoryModal} />
    <SeatPricingModal {...pricingModal} />
  </>
);

const SeatsManagementView: FC<SeatsManagementViewProps> = ({
  hallName,
  onBack,
  eventSelector,
  planStatus,
  headerActions,
  viewMode,
  visualView,
  tableView,
  planUploadModal,
  categoryModal,
  pricingModal,
}) => (
  <div className="px-4 sm:px-6 lg:px-8">
    <SeatsPageHeader hallName={hallName} onBack={onBack} />
    <EventSelectorCard {...eventSelector} />
    <PlanStatusCard {...planStatus} />
    <SeatsContentCard
      headerActions={headerActions}
      viewMode={viewMode}
      visualView={visualView}
      tableView={tableView}
    />
    <SeatsModals planUploadModal={planUploadModal} categoryModal={categoryModal} pricingModal={pricingModal} />
  </div>
);

export default SeatsManagementView;
