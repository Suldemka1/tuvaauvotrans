import Link from 'next/link';
import { FC } from 'react';
import { Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

/**
 * Reusable back navigation button with left arrow icon.
 */
interface BackButtonProps {
  onClick?: () => void;
  href?: string;
  label?: string;
}

const BackButton: FC<BackButtonProps> = ({ onClick, href, label = 'Назад' }) => {
  if (href) {
    return (
      <Link href={href}>
        <Button icon={<ArrowLeftOutlined />}>{label}</Button>
      </Link>
    );
  }
  return (
    <Button onClick={onClick} icon={<ArrowLeftOutlined />}>
      {label}
    </Button>
  );
};

export { BackButton };
export type { BackButtonProps };
