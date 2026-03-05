import { FC, ReactNode } from 'react';
import { Divider, Typography } from 'antd';

const { Title, Paragraph } = Typography;

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export const FormSection: FC<FormSectionProps> = ({ title, description, children }) => (
  <div>
    <Title level={4} style={{ marginBottom: 8 }}>
      {title}
    </Title>
    {description && (
      <Paragraph type="secondary" style={{ marginTop: 0, marginBottom: 16 }}>
        {description}
      </Paragraph>
    )}
    {children}
    <Divider style={{ marginTop: 24, marginBottom: 16 }} />
  </div>
);
