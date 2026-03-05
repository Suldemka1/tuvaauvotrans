import { FC } from 'react';
import { Alert, Modal, Space, Typography, Input } from 'antd';

const { Paragraph } = Typography;
const { TextArea } = Input;

type PlanUploadModalProps = {
  open: boolean;
  seatingPlanJson: string;
  loading: boolean;
  onChangeJson: (value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
};

const PlanUploadModal: FC<PlanUploadModalProps> = ({
  open,
  seatingPlanJson,
  loading,
  onChangeJson,
  onCancel,
  onSubmit,
}) => (
  <Modal
    title="Загрузка плана рассадки из Pretix"
    open={open}
    onCancel={onCancel}
    onOk={onSubmit}
    okText="Сохранить план"
    cancelText="Отмена"
    width={700}
    confirmLoading={loading}
  >
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Alert
        message="Инструкция"
        description={
          <div>
            <ol style={{ margin: 0, paddingLeft: '20px' }}>
              <li>Откройте Pretix и создайте план рассадки для вашего зала</li>
              <li>Экспортируйте план в формате JSON</li>
              <li>Скопируйте JSON объект и вставьте его в поле ниже</li>
              <li>Нажмите "Сохранить план" для создания мест в системе</li>
            </ol>
          </div>
        }
        type="info"
        style={{ marginBottom: '16px' }}
      />
      <div>
        <Paragraph strong>JSON объект плана рассадки:</Paragraph>
        <TextArea
          rows={12}
          value={seatingPlanJson}
          onChange={(event) => onChangeJson(event.target.value)}
          placeholder='Вставьте JSON объект из Pretix, например: {"rows": [...], "seats": [...]}'
          style={{ fontFamily: 'monospace', fontSize: '12px' }}
        />
      </div>
    </Space>
  </Modal>
);

export default PlanUploadModal;
