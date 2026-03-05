import {FC} from 'react';
import {Tooltip} from 'antd';
import {Seat, SeatStatus} from '@/models';
import {getStatusColor} from './statusUtils';
import {buildSeatVisualState} from './seatPlanUtils';

type Dimensions = {
    scale: number;
};

type ZoneProps = {
    zone: any;
    zoneIndex: number;
    dimensions: Dimensions;
    getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
    getCategoryColor: (categoryName: string) => string;
    categoryManagementMode: boolean;
    selectedSeatIds: string[];
    paymentMode: boolean;
    cartSeatIds: string[];
    eventId?: string;
    onSeatClick: (seat: any, row: any, event: React.MouseEvent) => void;
};

type RowProps = ZoneProps & {
    row: any;
    rowIndex: number;
    zoneIndex: number;
};

type SeatProps = RowProps & {
    seat: any;
    seatIndex: number;
    rowX: number;
    rowY: number;
};

const RowLabels: FC<{
    row: any;
    rowIndex: number;
    rowX: number;
    rowY: number;
    scale: number;
}> = ({row, rowIndex, rowX, rowY, scale}) => {
    if (!row.row_number || !row.seats?.length) return null;
    const rowLabel = row.display_label ?? row.column_label ?? row.row_number;
    const seatSize = 20;
    const seatsX = row.seats.map((s: any) => s.position?.x ?? 0);
    const seatsY = row.seats.map((s: any) => s.position?.y ?? 0);
    const leftEdge = rowX + Math.min(...seatsX);
    const rightEdge = rowX + Math.max(...seatsX) + seatSize;
    const rowCenterY = rowY + (Math.min(...seatsY) + Math.max(...seatsY) + seatSize) / 2;
    const rowNumStyle: React.CSSProperties = {
        position: 'absolute',
        fontSize: '10px',
        fontWeight: 'bold',
        color: '#333',
        whiteSpace: 'nowrap',
        zIndex: 5,
    };
    const offset = 6;

    return (
        <>
            <div
                key={`row-${rowIndex}-left`}
                style={{
                    ...rowNumStyle,
                    left: `${(leftEdge - offset) * scale}px`,
                    top: `${rowCenterY * scale}px`,
                    transform: 'translate(-100%, -50%)',
                }}
            >
                {rowLabel}
            </div>
            <div
                key={`row-${rowIndex}-right`}
                style={{
                    ...rowNumStyle,
                    left: `${(rightEdge + offset) * scale}px`,
                    top: `${rowCenterY * scale}px`,
                    transform: 'translateY(-50%)',
                }}
            >
                {rowLabel}
            </div>
        </>
    );
};

const SeatPlanSeat: FC<SeatProps> = ({
                                         seat,
                                         seatIndex,
                                         row,
                                         rowIndex,
                                         rowX,
                                         rowY,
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
    const seatX = rowX + (seat.position?.x || 0);
    const seatY = rowY + (seat.position?.y || 0);
    const seatInfo = getSeatInfo(row.row_number || '', seat.seat_number || '');
    const status = seatInfo?.status || SeatStatus.AVAILABLE;
    const statusColor = getStatusColor(status, {
        isIncludedInEvent: seatInfo?.isIncludedInEvent,
    });
    const categoryColor = getCategoryColor(seat.category || '');
    const visual = buildSeatVisualState({
        seat,
        row,
        rowIndex,
        seatIndex,
        seatInfo,
        status,
        statusColor,
        categoryColor,
        categoryManagementMode,
        selectedSeatIds,
        paymentMode,
        cartSeatIds,
        eventId,
        seatX,
        seatY,
        scale: dimensions.scale,
    });

    return (
        <Tooltip title={visual.tooltip} mouseEnterDelay={0.3}>
            <div
                onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onSeatClick(seat, row, e);
                }}
                onMouseDown={(e) => e.stopPropagation()}
                style={visual.style}
                onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.2)';
                    e.currentTarget.style.zIndex = '1000';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.zIndex = '10';
                }}
            >
                {visual.label}
            </div>
        </Tooltip>
    );
};

const SeatPlanRow: FC<RowProps> = ({
                                       row,
                                       rowIndex,
                                       zoneIndex,
                                       zone,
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
    const rowX = zone.position?.x + (row.position?.x || 0);
    const rowY = zone.position?.y + (row.position?.y || 0);

    return (
        <div>
            {row.seats?.map((seat: any, seatIndex: number) => (
                <SeatPlanSeat
                    key={seat.uuid || seat.seat_guid || seatIndex}
                    seat={seat}
                    seatIndex={seatIndex}
                    row={row}
                    rowIndex={rowIndex}
                    zoneIndex={zoneIndex}
                    rowX={rowX}
                    rowY={rowY}
                    zone={zone}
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
            ))}
            {/*<RowLabels row={row} rowIndex={rowIndex} rowX={rowX} rowY={rowY} scale={dimensions.scale}/>*/}
        </div>
    );
};

const SeatPlanZone: FC<ZoneProps> = ({
                                         zone,
                                         zoneIndex,
                                         dimensions,
                                         getSeatInfo,
                                         getCategoryColor,
                                         categoryManagementMode,
                                         selectedSeatIds,
                                         paymentMode,
                                         cartSeatIds,
                                         eventId,
                                         onSeatClick,
                                     }) => (
    <div key={zone.uuid || zoneIndex} style={{position: 'relative'}}>

        {zone.rows?.map((row: any, rowIndex: number) => (
            <SeatPlanRow
                key={row.uuid || rowIndex}
                row={row}
                rowIndex={rowIndex}
                zoneIndex={zoneIndex}
                zone={zone}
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
        ))}

        {zone.areas?.map((area: any, areaIndex: number) => {
            const areaX = zone.position?.x + (area.position?.x || 0);
            const areaY = zone.position?.y + (area.position?.y || 0);

            return (
                <div
                    key={area.uuid || areaIndex}
                    style={{
                        position: 'absolute',
                        left: `${areaX * dimensions.scale}px`,
                        top: `${areaY * dimensions.scale}px`,
                        width: area.text.text == "" ? area.rectangle?.width
                            ? `${area.rectangle.width * dimensions.scale}px`
                            : '100px' : 'auto',
                        height: area.text.text == "" ? area.rectangle?.height
                            ? `${area.rectangle.height * dimensions.scale}px`
                            : '50px' : 'auto',
                        backgroundColor: area.text.text == "" ? area.color : undefined,
                        border: area.text.text == "" ? `2px solid ${area.border_color || '#000'}` : "none",
                        borderRadius: '4px',
                        opacity: 0.3,
                        pointerEvents: 'none',
                    }}
                >
                    <p style={{color: "black"}}>
                        {area?.text.text}
                    </p>
                </div>
            );
        })}
    </div>
);

const SeatPlanCanvas: FC<{
    zones: any[];
    dimensions: Dimensions;
    getSeatInfo: (rowNumber: string, seatNumber: string) => Seat | null;
    getCategoryColor: (categoryName: string) => string;
    categoryManagementMode: boolean;
    selectedSeatIds: string[];
    paymentMode: boolean;
    cartSeatIds: string[];
    eventId?: string;
    onSeatClick: (seat: any, row: any, event: React.MouseEvent) => void;
}> = ({zones, ...rest}) => (
    <>
        {zones.map((zone, zoneIndex) => (
            <SeatPlanZone key={zone.uuid || zoneIndex} zone={zone} zoneIndex={zoneIndex} {...rest} />
        ))}
    </>
);

export default SeatPlanCanvas;
