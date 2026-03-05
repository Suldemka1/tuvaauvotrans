import { FC } from 'react';
import { Button, Collapse, Table, Tag } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { Seat } from '@/models';
import { canSellSeat, getSeatDisplayStatus } from './statusUtils';

type SeatsByRow = {
  row: string;
  seats: Seat[];
};

type SeatTableViewProps = {
  seatsByRow: SeatsByRow[];
  onSellSeat: (seat: Seat) => void;
};

const renderStatus = (_: unknown, seat: Seat) => {
  const status = getSeatDisplayStatus(seat);
  return <Tag color={status.color}>{status.text}</Tag>;
};

const renderPrice = (_: unknown, seat: Seat) =>
  seat.price || seat.price === 0 ? `${seat.price} ₽` : '—';

const renderBuyer = (_: unknown, seat: Seat) => {
  const ticket = Array.isArray(seat.tickets) ? seat.tickets[0] : undefined;
  return ticket?.customerName || '—';
};

const renderPhone = (_: unknown, seat: Seat) => {
  const ticket = Array.isArray(seat.tickets) ? seat.tickets[0] : undefined;
  return ticket?.customerPhone || '—';
};

const buildSeatTableColumns = (
  onSellSeat: (seat: Seat) => void,
): ColumnsType<Seat> => [
  {
    title: 'Место',
    dataIndex: 'number',
    key: 'number',
    width: 90,
    render: (_: unknown, seat: Seat) => String(seat.number),
  },
  {
    title: 'Статус',
    dataIndex: 'status',
    key: 'status',
    width: 180,
    render: renderStatus,
  },
  {
    title: 'Цена',
    dataIndex: 'price',
    key: 'price',
    width: 110,
    render: renderPrice,
  },
  {
    title: 'Покупатель',
    key: 'buyer',
    render: renderBuyer,
  },
  {
    title: 'Телефон',
    key: 'phone',
    width: 160,
    render: renderPhone,
  },
  {
    title: '',
    key: 'action',
    width: 140,
    render: (_: unknown, seat: Seat) => (
      <Button
        type="primary"
        size="small"
        disabled={!canSellSeat(seat)}
        onClick={() => onSellSeat(seat)}
      >
        Продать
      </Button>
    ),
  },
];

const SeatTableView: FC<SeatTableViewProps> = ({ seatsByRow, onSellSeat }) => {
  const columns = buildSeatTableColumns(onSellSeat);

  return (
    <div>
      <Collapse
        accordion={false}
        bordered={false}
        style={{ background: '#0b1b3a', borderRadius: 8 }}
        items={seatsByRow.map(({ row, seats }) => ({
          key: row,
          label: <span style={{ color: '#fff', fontWeight: 600 }}>Ряд {row}</span>,
          children: (
            <Table
              size="small"
              pagination={false}
              rowKey={(seat) => seat.id}
              dataSource={seats}
              columns={columns}
            />
          ),
        }))}
      />
    </div>
  );
};

export default SeatTableView;
