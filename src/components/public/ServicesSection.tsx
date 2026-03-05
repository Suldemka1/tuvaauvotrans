'use client';

import Image from 'next/image';
import Link from 'next/link';
import styles from './ServicesSection.module.css';

export type ServiceCard = {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  href: string;
};

type ServicesSectionProps = {
  services: ServiceCard[];
};

export const ServicesSection = ({ services }: ServicesSectionProps) => {
  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Сервисы</h2>
        <p className={styles.subtitle}>
          Дополнительные цифровые возможности для пассажиров.
        </p>
      </div>

      <div className={styles.grid}>
        {services.map((service) => (
          <Link key={service.id} href={service.href} className={styles.card}>
            <div className={styles.imageWrap}>
              <Image
                src={service.imageSrc}
                alt={service.title}
                fill
                className={styles.image}
                sizes="(max-width: 768px) 100vw, 50vw"
                priority={false}
              />
            </div>
            <div className={styles.content}>
              <h3 className={styles.cardTitle}>{service.title}</h3>
              <p className={styles.cardText}>{service.description}</p>
              <span className={styles.linkHint}>Подробнее →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
