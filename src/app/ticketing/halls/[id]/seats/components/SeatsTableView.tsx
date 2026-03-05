import { FC } from 'react';
import { Table, Typography } from 'antd';
import { buildSeatColumns } from './seatColumns';

const { Paragraph: AntParagraph } = Typography;

type SeatsTableViewProps = {
  seats: any[];
  selectedSeatIds: string[];
  onSelectionChange: (seatIds: string[]) => void;
};

const SeatsTableView: FC<SeatsTableViewProps> = ({ seats, selectedSeatIds, onSelectionChange }) => {
  if (seats.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <AntParagraph>Места еще не созданы</AntParagraph>
        <AntParagraph type="secondary">
          Используйте план рассадки из Pretix для автоматического создания мест
        </AntParagraph>
      </div>
    );
  }

  return (
    <Table
      columns={buildSeatColumns()}
      dataSource={seats}
      rowKey="id"
      rowSelection={{
        selectedRowKeys: selectedSeatIds,
        onChange: (selectedRowKeys) => onSelectionChange(selectedRowKeys as string[]),
        getCheckboxProps: () => ({ disabled: false }),
      }}
      pagination={{
        pageSize: 20,
        showSizeChanger: true,
        showTotal: (total) => `Всего: ${total}`,
      }}
    />
  );
};

export default SeatsTableView;
