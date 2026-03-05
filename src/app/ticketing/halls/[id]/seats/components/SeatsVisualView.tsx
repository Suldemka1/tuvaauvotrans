import { FC } from 'react';
import { Alert, Button, Card, Space, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { Seat, SeatingPlanModel } from '@/models';
import SeatingPlanVisualization from '@/components/SeatingPlanVisualization';

const { Paragraph: AntParagraph } = Typography;

type SeatsVisualViewProps = {
  seatingPlan: any;
  seats: Seat[];
  hallId: string;
  selectedEventId?: string;
  selectedSeatIds: string[];
  onSeatSelect: (seatIds: string[]) => void;
  onSeatUpdate: () => void;
  onCreateSeats: () => void;
  loading: boolean;
};

const SeatsVisualView: FC<SeatsVisualViewProps> = ({
  seatingPlan,
  seats,
  hallId,
  selectedEventId,
  selectedSeatIds,
  onSeatSelect,
  onSeatUpdate,
  onCreateSeats,
  loading,
}) => {
  if (!seatingPlan) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <AntParagraph>План рассадки не загружен</AntParagraph>
        <AntParagraph type="secondary">
          Загрузите план рассадки из Pretix для визуального отображения мест
        </AntParagraph>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '20px', textAlign: 'center' }}>
        <AntParagraph strong>Визуализация плана рассадки</AntParagraph>
        {seats.length === 0 && (
          <Space direction="vertical" size="small">
            <AntParagraph type="secondary" style={{ marginBottom: 0 }}>
              План рассадки загружен, но места еще не созданы в системе
            </AntParagraph>
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              onClick={onCreateSeats}
              loading={loading}
            >
              Создать места из плана
            </Button>
          </Space>
        )}
      </div>
      <Card style={{ backgroundColor: '#fff' }}>
        {selectedEventId ? (
          <SeatingPlanVisualization
            seatingPlan={SeatingPlanModel.fromJson({
              ...seatingPlan,
              data: seatingPlan.planData || seatingPlan.data,
            })}
            seats={seats}
            hallId={hallId}
            eventId={selectedEventId}
            onSeatUpdate={onSeatUpdate}
            categoryManagementMode={true}
            selectedSeatIds={selectedSeatIds}
            onSeatSelect={onSeatSelect}
          />
        ) : (
          <SeatingPlanVisualization
            seatingPlan={SeatingPlanModel.fromJson({
              ...seatingPlan,
              data: seatingPlan.planData || seatingPlan.data,
            })}
            seats={seats}
            hallId={hallId}
            onSeatUpdate={onSeatUpdate}
            categoryManagementMode={true}
            selectedSeatIds={selectedSeatIds}
            onSeatSelect={onSeatSelect}
          />
        )}
        {!selectedEventId && (
          <Alert
            message="Выберите событие"
            description="Для управления билетами и местами необходимо выбрать событие"
            type="info"
            showIcon
            style={{ marginTop: '16px' }}
          />
        )}
      </Card>
    </div>
  );
};

export default SeatsVisualView;
