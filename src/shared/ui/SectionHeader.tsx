import { FC, ReactNode } from 'react';
import { Typography } from 'antd';
import styles from '@/shared/styles/utils.module.css';

const { Title, Text } = Typography;

interface SectionHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
}

export const SectionHeader: FC<SectionHeaderProps> = ({ title, subtitle }) => (
  <div>
    <Title level={2} className={styles['section-title']} style={{ marginBottom: subtitle ? 8 : 16 }}>
      {title}
    </Title>
    {subtitle && (
      <Text className={styles['section-subtitle']}>{subtitle}</Text>
    )}
  </div>
);
