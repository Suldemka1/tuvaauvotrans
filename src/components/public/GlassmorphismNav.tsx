'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { DownOutlined } from '@ant-design/icons';
import styles from './GlassmorphismNav.module.css';

interface NavItem {
  label: string;
  href: string;
  subItems?: NavSubItem[];
}

interface NavSubItem {
  label: string;
  href: string;
}

interface GlassmorphismNavProps {
  variant?: 'light' | 'dark';
  className?: string;
}

const navItems: NavItem[] = [
  {
    label: 'О компании',
    href: '/about',
  },
  {
    label: 'Услуги',
    href: '/services',
  },
  {
    label: 'Новости',
    href: '/news',
  },
  {
    label: 'Статьи',
    href: '/articles',
  },
  {
    label: 'Контакты',
    href: '/contacts',
  },
];

export const GlassmorphismNav = ({ variant = 'light', className }: GlassmorphismNavProps) => {
  const pathname = usePathname();
  const variantClass = variant === 'dark' ? styles.navDark : styles.navLight;
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const handleToggleDropdown = (key: string) => {
    setOpenDropdown(previous => (previous === key ? null : key));
  };

  const handleCloseDropdown = () => {
    setOpenDropdown(null);
  };

  return (
    <nav className={`${styles.nav} ${variantClass} ${className ?? ''}`.trim()}>
      <div className={styles['nav__container']}>
        {navItems.map((item, index) => {
          const dropdownKey = `${item.href}-${item.label}-${index}`;
          const isSubItemActive =
            item.subItems?.some(
              subItem => pathname === subItem.href || pathname.startsWith(subItem.href),
            ) ?? false;
          const isActive =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href)) ||
            isSubItemActive;

          if (item.subItems?.length) {
            const isDropdownOpen = openDropdown === dropdownKey || isSubItemActive;

            return (
              <div
                key={dropdownKey}
                className={`${styles['nav__dropdown']} ${isActive ? styles['nav__item--active'] : ''}`}
                onMouseLeave={handleCloseDropdown}
              >
                <button
                  type="button"
                  className={`${styles['nav__item']} ${styles['nav__item--parent']}`}
                  onClick={() => handleToggleDropdown(dropdownKey)}
                  onMouseEnter={() => handleToggleDropdown(dropdownKey)}
                  aria-haspopup="true"
                  aria-expanded={isDropdownOpen}
                >
                  <span className={styles['nav__label']}>{item.label}</span>
                  <DownOutlined className={styles['nav__caret']} />
                </button>
                <div
                  className={`${styles['nav__dropdown-list']} ${
                    isDropdownOpen ? styles['nav__dropdown-list--open'] : ''
                  }`}
                >
                  {item.subItems.map(subItem => {
                    const isSubActive =
                      pathname === subItem.href ||
                      (subItem.href !== '/' && pathname.startsWith(subItem.href));

                    return (
                      <Link
                        key={`${subItem.href}-${subItem.label}`}
                        href={subItem.href}
                        className={`${styles['nav__dropdown-item']} ${
                          isSubActive ? styles['nav__dropdown-item--active'] : ''
                        }`}
                        onClick={handleCloseDropdown}
                      >
                        <span className={styles['nav__label']}>{subItem.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          }

          return (
            <Link
              key={`${item.href}-${item.label}-${index}`}
              href={item.href}
              className={`${styles['nav__item']} ${isActive ? styles['nav__item--active'] : ''}`}
            >
              <span className={styles['nav__label']}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
