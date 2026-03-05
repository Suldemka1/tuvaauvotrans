'use client';

import { FC } from 'react';

import { MoonFilled, SunFilled } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';

import { useTheme } from '@/providers/ThemeProvider';

export const ThemeToggle: FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему';
  const icon = isDark ? <SunFilled /> : <MoonFilled />;
  const buttonText = isDark ? 'Светлая' : 'Тёмная';
  return (
    <Tooltip title={label} placement="left">
      <Button
        aria-label={label}
        icon={icon}
        onClick={toggleTheme}
        shape="round"
        type="default"
        size="middle"
      >
        {buttonText}
      </Button>
    </Tooltip>
  );
};
