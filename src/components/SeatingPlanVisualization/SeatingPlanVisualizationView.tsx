import {FC} from 'react';
import {Form} from 'antd';
import {Seat} from '@/models';
import SeatTableView from './SeatTableView';
import SeatPlanView from './SeatPlanView';
import TicketCreateModal from './TicketCreateModal';
import TransferModal from './TransferModal';
import {PlanDimensions, SeatSelection} from './types';
import PlanLegend from "@/components/SeatingPlanVisualization/PlanLegend";

type PlanBodyProps = {
    viewMode: 'plan' | 'table';
    seatsByRow: { row: string; seats: Seat[] }[];
    planData: any;
    dimensions: PlanDimensions;
    getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
    getCategoryColor: (categoryName: string) => string;
    categoryManagementMode: boolean;
    selectedSeatIds: string[];
    paymentMode: boolean;
    cartSeatIds: string[];
    eventId?: string;
    onSeatClick: (seatData: any, rowData: any, event?: React.MouseEvent) => void;
    onSellSeat: (seatInfo: Seat) => void;
};

type TicketModalsProps = {
    paymentMode: boolean;
    createTicketModalVisible: boolean;
    transferModalVisible: boolean;
    selectedSeat: SeatSelection | null;
    selectedSeats: SeatSelection[];
    cashierMode: boolean;
    loading: boolean;
    form: ReturnType<typeof Form.useForm>[0];
    seats: Seat[];
    onCancelCreate: () => void;
    onSubmitCreate: (values: any) => void;
    onPhoneChange: (value: string) => void;
    onCancelTransfer: () => void;
    onSubmitTransfer: (values: any) => void;
};

const PlanBody: FC<PlanBodyProps> = ({
                                         viewMode,
                                         seatsByRow,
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
                                         onSellSeat,
                                     }) => {
    if (viewMode === 'table') {
        return <SeatTableView seatsByRow={seatsByRow} onSellSeat={onSellSeat}/>;
    }

    return (
        <>
            <div style={{display: 'flex', justifyContent: 'flex-end', marginBottom: '12px'}}>
                <PlanLegend/>
            </div>
            <SeatPlanView
                planData={planData}
                dimensions={dimensions}
                getSeatInfo={getSeatInfo}
                getCategoryColor={getCategoryColor}
                categoryManagementMode={categoryManagementMode}
                selectedSeatIds={selectedSeatIds}
                paymentMode={paymentMode}
                cartSeatIds={cartSeatIds}
                eventId={eventId}
                onSeatClick={onSeatClick}
            />
        </>
    );
};

const TicketModals: FC<TicketModalsProps> = ({
                                                 paymentMode,
                                                 createTicketModalVisible,
                                                 transferModalVisible,
                                                 selectedSeat,
                                                 selectedSeats,
                                                 cashierMode,
                                                 loading,
                                                 form,
                                                 seats,
                                                 onCancelCreate,
                                                 onSubmitCreate,
                                                 onPhoneChange,
                                                 onCancelTransfer,
                                                 onSubmitTransfer,
                                             }) => (
    <>
        {!paymentMode && (
            <TicketCreateModal
                open={createTicketModalVisible}
                selectedSeat={selectedSeat}
                selectedSeats={selectedSeats}
                cashierMode={cashierMode}
                paymentMode={paymentMode}
                loading={loading}
                form={form}
                onCancel={onCancelCreate}
                onSubmit={onSubmitCreate}
                onPhoneChange={onPhoneChange}
            />
        )}
        <TransferModal
            open={transferModalVisible}
            selectedSeat={selectedSeat}
            seats={seats}
            loading={loading}
            form={form}
            onCancel={onCancelTransfer}
            onSubmit={onSubmitTransfer}
        />
    </>
);

const SeatingPlanVisualizationView: FC<PlanBodyProps & TicketModalsProps> = (props) => (
    <>
        <PlanBody {...props} />
        <TicketModals {...props} />
    </>
);

export default SeatingPlanVisualizationView;
