import { FC, ChangeEvent } from 'react';
import { Alert, Badge, Button, Card, Space, Typography } from 'antd';
import { FileAddOutlined, LinkOutlined } from '@ant-design/icons';
const { Paragraph } = Typography;

const PlanStatusCard: FC<{
  planLoading: boolean;
  seatingPlan: any;
  loading: boolean;
  onOpenPretix: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  fileInputId: string;
}> = ({ planLoading, seatingPlan, loading, onOpenPretix, onFileChange, fileInputId }) => (
  <Card className="glass-card" style={{ marginBottom: '24px' }}>
    {planLoading ? (
      <Alert message="Загрузка информации о плане рассадки..." type="info" />
    ) : seatingPlan ? (
      <Alert
        message={
          <Space>
            <span>План рассадки создан</span>
            <Badge status="success" text={seatingPlan.name || 'План рассадки'} />
          </Space>
        }
        description={
          <div>
            <Paragraph style={{ marginBottom: '12px' }}>
              У зала есть план рассадки: <strong>{seatingPlan.name}</strong>
            </Paragraph>
            <Paragraph type="secondary" style={{ fontSize: '12px', margin: 0 }}>
              Создан:{' '}
              {new Date(seatingPlan.createdAt || seatingPlan.created_at).toLocaleDateString('ru-RU')}
              {seatingPlan.totalSeats && ` • Всего мест: ${seatingPlan.totalSeats}`}
            </Paragraph>
            <Space style={{ marginTop: '12px' }}>
              <Button type="primary" icon={<LinkOutlined />} onClick={onOpenPretix}>
                Обновить план рассадки
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={onFileChange}
                style={{ display: 'none' }}
                id={fileInputId}
              />
              <Button
                type="default"
                icon={<FileAddOutlined />}
                onClick={() => document.getElementById(fileInputId)?.click()}
                loading={loading}
              >
                Загрузить JSON файл
              </Button>
            </Space>
          </div>
        }
        type="success"
        showIcon
      />
    ) : (
      <Alert
        message="Создание плана рассадки"
        description={
          <div>
            <Paragraph style={{ marginBottom: '12px' }}>
              Для создания плана рассадки используйте сервис Pretix:
            </Paragraph>
            <Space direction="vertical" size="small">
              <Space>
                <Button type="primary" icon={<LinkOutlined />} onClick={onOpenPretix} size="large">
                  Открыть Pretix для создания плана
                </Button>
                <input
                  type="file"
                  accept=".json"
                  onChange={onFileChange}
                  style={{ display: 'none' }}
                  id={fileInputId}
                />
                <Button
                  type="default"
                  icon={<FileAddOutlined />}
                  onClick={() => document.getElementById(fileInputId)?.click()}
                  size="large"
                  loading={loading}
                >
                  Загрузить JSON файл
                </Button>
              </Space>
              <Paragraph type="secondary" style={{ fontSize: '12px', margin: 0 }}>
                1. Откройте Pretix и создайте план рассадки (или используйте существующий JSON файл)
                <br />
                2. Экспортируйте план в формате JSON
                <br />
                3. Загрузите JSON файл или вставьте JSON в форму ниже
              </Paragraph>
            </Space>
          </div>
        }
        type="info"
        showIcon
      />
    )}
  </Card>
);

export default PlanStatusCard;
