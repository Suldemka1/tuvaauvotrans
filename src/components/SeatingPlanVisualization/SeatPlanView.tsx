import {FC} from 'react';
import {Typography} from 'antd';
import {Seat} from '@/models';
import {PlanDimensions} from './types';
import {isPlanDataValid} from './seatPlanUtils';
import SeatPlanCanvas from './SeatPlanCanvas';
import PlanLegend from './PlanLegend';

const {Paragraph} = Typography;

type SeatPlanViewProps = {
    planData: any;
    dimensions: PlanDimensions;
    getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
    getCategoryColor: (categoryName: string) => string;
    categoryManagementMode: boolean;
    selectedSeatIds: string[];
    paymentMode: boolean;
    cartSeatIds: string[];
    eventId?: string;
    onSeatClick: (seat: any, row: any, event: React.MouseEvent) => void;
};

const SeatPlanView: FC<SeatPlanViewProps> = ({
                                                 planData,
                                                 dimensions,
                                                 getSeatInfo,
                                                 getCategoryColor,
                                                 categoryManagementMode,
                                                 selectedSeatIds,
                                                 paymentMode,
                                                 cartSeatIds,
                                                 eventId,
                                                 onSeatClick,
                                             }) => {
    if (!isPlanDataValid(planData)) {
        return (
            <div style={{textAlign: 'center', padding: '40px'}}>
                <Paragraph>План рассадки не содержит данных</Paragraph>
                <Paragraph type="secondary" style={{fontSize: '12px', marginTop: '8px'}}>
                    Проверьте консоль браузера для подробностей
                </Paragraph>
            </div>
        );
    }

    return (
        <div style={{overflow: 'auto', maxHeight: '800px', padding: '20px'}}>

            <div
                style={{
                    position: 'relative',
                    width: dimensions.width,
                    height: dimensions.height,
                    margin: '0 auto',
                    backgroundColor: '#f5f5f5',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                }}
            >
                <SeatPlanCanvas
                    zones={planData.zones}
                    dimensions={{scale: dimensions.scale}}
                    getSeatInfo={getSeatInfo}
                    getCategoryColor={getCategoryColor}
                    categoryManagementMode={categoryManagementMode}
                    selectedSeatIds={selectedSeatIds}
                    paymentMode={paymentMode}
                    cartSeatIds={cartSeatIds}
                    eventId={eventId}
                    onSeatClick={onSeatClick}
                />
            </div>
        </div>
    );
};

export default SeatPlanView;
