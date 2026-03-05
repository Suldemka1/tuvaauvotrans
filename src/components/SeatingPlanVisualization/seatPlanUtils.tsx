import { Seat, SeatStatus } from '@/models';
import { getStatusText } from './statusUtils';

type SeatTooltipParams = {
  row: any;
  rowIndex: number;
  seat: any;
  seatIndex: number;
  seatInfo?: Seat | null;
  status: SeatStatus | string;
  categoryManagementMode: boolean;
  isSelected: boolean;
  isInCart: boolean;
  paymentMode: boolean;
  eventId?: string;
};

type SeatStyleParams = {
  seatX: number;
  seatY: number;
  scale: number;
  isSelected: boolean;
  borderColor: string;
  borderWidth: string;
  backgroundColor: string;
};

type SeatVisualParams = {
  seat: any;
  row: any;
  rowIndex: number;
  seatIndex: number;
  seatInfo?: Seat | null;
  status: SeatStatus | string;
  statusColor: string;
  categoryColor: string;
  categoryManagementMode: boolean;
  selectedSeatIds: string[];
  paymentMode: boolean;
  cartSeatIds: string[];
  eventId?: string;
  seatX: number;
  seatY: number;
  scale: number;
};

export const isPlanDataValid = (planData: any): boolean =>
  Array.isArray(planData?.zones) && planData.zones.length > 0;

export const buildSeatTooltip = (params: SeatTooltipParams): React.ReactNode => {
  const {
    row,
    rowIndex,
    seat,
    seatIndex,
    seatInfo,
    status,
    categoryManagementMode,
    isSelected,
    isInCart,
    paymentMode,
    eventId,
  } = params;
  const tickets = seatInfo?.tickets || [];
  const ticket = Array.isArray(tickets) ? tickets[0] : tickets;

  return (
    <div>
      <div><strong>Ряд:</strong> {row.row_number || rowIndex + 1}</div>
      <div><strong>Место:</strong> {seat.seat_number || seatIndex + 1}</div>
      {seat.category && <div><strong>Категория:</strong> {seat.category}</div>}
      {seatInfo && (
        <>
          <div><strong>Статус:</strong> {getStatusText(status)}</div>
          {seatInfo.isIncludedInEvent === false && (
            <div><strong>Продажа:</strong> Исключено из продажи</div>
          )}
          {seatInfo.price !== undefined && seatInfo.price !== null && (
            <div><strong>Цена:</strong> {seatInfo.price} ₽</div>
          )}
          {ticket && (
            <>
              <div><strong>Билет:</strong> {ticket.ticketNumber || 'N/A'}</div>
              {ticket.customerName && <div><strong>Покупатель:</strong> {ticket.customerName}</div>}
              {ticket.customerPhone && <div><strong>Телефон:</strong> {ticket.customerPhone}</div>}
              {ticket.customerEmail && <div><strong>Email:</strong> {ticket.customerEmail}</div>}
            </>
          )}
        </>
      )}
      {categoryManagementMode && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#1890ff' }}>
          {isSelected ? '✓ Выбрано' : 'Ctrl+Click для выбора'}
        </div>
      )}
      {!categoryManagementMode && eventId && paymentMode && (
        <div style={{ marginTop: '8px', fontSize: '12px', color: '#1890ff' }}>
          {isInCart ? '✓ В корзине' : 'Клик для добавления в корзину'}
        </div>
      )}
    </div>
  );
};

export const buildSeatStyle = (params: SeatStyleParams): React.CSSProperties => ({
  position: 'absolute',
  left: `${params.seatX * params.scale}px`,
  top: `${params.seatY * params.scale}px`,
  width: '20px',
  height: '20px',
  backgroundColor: params.backgroundColor,
  border: `${params.borderWidth} solid ${params.borderColor}`,
  borderRadius: '3px',
  boxShadow: params.isSelected
    ? '0 0 8px rgba(24, 144, 255, 0.6)'
    : '0 1px 2px rgba(0,0,0,0.2)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '8px',
  color: '#fff',
  fontWeight: 'bold',
  transition: 'all 0.2s',
  zIndex: 10,
  userSelect: 'none',
});

export const buildSeatVisualState = (params: SeatVisualParams) => {
  const {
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
    scale,
  } = params;
  const isSelectedForCategory =
    Boolean(categoryManagementMode && seatInfo?.id && selectedSeatIds.includes(seatInfo.id));
  const isInCart =
    Boolean(!categoryManagementMode && paymentMode && seatInfo?.id && cartSeatIds.includes(seatInfo.id));
  const isSelected = isSelectedForCategory || isInCart;
  const isBlocked = ['occupied', 'sold'].includes(String(status).toLowerCase());
  const borderColor = isSelected ? '#1890ff' : isBlocked ? '#ff4d4f' : '#333';
  const borderWidth = isSelected ? '3px' : '2px';

  return {
    tooltip: buildSeatTooltip({
      row,
      rowIndex,
      seat,
      seatIndex,
      seatInfo,
      status,
      categoryManagementMode,
      isSelected,
      isInCart,
      paymentMode,
      eventId,
    }),
    style: buildSeatStyle({
      seatX,
      seatY,
      scale,
      isSelected,
      borderColor,
      borderWidth,
      backgroundColor: seatInfo ? statusColor : categoryColor,
    }),
    label: seat.seat_number || seatIndex + 1,
  };
};
