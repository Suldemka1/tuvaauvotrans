import styles from './public-page-loader.module.css';

interface PublicPageLoaderProps {
  heading: string;
  description: string;
}

export function PublicPageLoader({ heading, description }: PublicPageLoaderProps) {
  const categoryPlaceholders = ['Категория', 'Категория', 'Категория', 'Категория', 'Категория'];
  const cardPlaceholders = Array.from({ length: 6 });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{heading}</h1>
          <span className={styles.badge}>Загрузка</span>
        </div>
        <p className={styles.description}>{description}</p>
      </div>

      <div className={styles.categories}>
        {categoryPlaceholders.map((label, index) => (
          <div key={`${label}-${index}`} className={styles.category}>
            <span className={styles.skeletonText}>{label}</span>
          </div>
        ))}
      </div>

      <div className={styles.grid}>
        {cardPlaceholders.map((_, index) => (
          <div key={`card-${index}`} className={styles.card}>
            <div className={styles.imageSkeleton} />
            <div className={styles.textSkeletonShort} />
            <div className={styles.textSkeletonLong} />
            <div className={styles.tags}>
              <span className={styles.tag} />
              <span className={styles.tag} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
