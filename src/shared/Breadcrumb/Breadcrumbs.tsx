import Link from 'next/link';
import styles from './Breadcrumbs.module.css';

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
      {items.map((item, index) => (
        <div key={index} className={styles['breadcrumbs__item']}>
          {index > 0 && <span className={styles['breadcrumbs__separator']}>/</span>}
          <Link href={item.href} className={styles['breadcrumbs__link']}>
            {item.label}
          </Link>
        </div>
      ))}
    </nav>
  );
};