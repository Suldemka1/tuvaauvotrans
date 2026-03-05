import { Tag } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { SeatModel } from '@/models';

export const buildSeatColumns = (): ColumnsType<any> => [
  {
    title: 'Ряд',
    dataIndex: 'row',
    key: 'row',
  },
  {
    title: 'Место',
    dataIndex: 'number',
    key: 'number',
  },
  {
    title: 'Категория',
    dataIndex: 'category',
    key: 'category',
    render: (category: string) => {
      if (!category) return <Tag>Стандарт</Tag>;
      return <Tag>{SeatModel.getCategoryText({ category } as any)}</Tag>;
    },
  },
  {
    title: 'Статус',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => {
      const seat = { status } as any;
      return <Tag color={SeatModel.getStatusColor(seat)}>{SeatModel.getStatusText(seat)}</Tag>;
    },
  },
  {
    title: 'Цена',
    dataIndex: 'price',
    key: 'price',
    render: (price: number) => {
      if (price === null || price === undefined) return '-';
      return SeatModel.formatPrice({ price } as any);
    },
  },
];
