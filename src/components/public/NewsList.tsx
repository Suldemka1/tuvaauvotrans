'use client';

import { Card, Tag, Empty, Badge } from 'antd';
import Link from 'next/link';
import Image from 'next/image';
import type { NewsItem } from '@/models';
import { NewsItemModel } from '@/models';
import { normalizeImageUrl, NEWS_PLACEHOLDER } from '@/utils/imageUtils';
import styles from './NewsList.module.css';

interface NewsListProps {
  news: NewsItem[];
}

export const NewsList = ({ news }: NewsListProps) => {
  if (!news || !Array.isArray(news) || news.length === 0) {
    return (
      <Empty
        description="Новости не найдены"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        className={styles.empty}
      />
    );
  }

  return (
    <div className={styles.grid}>
      {news.map((newsItem) => {
        const coverLink =
          newsItem.cover
            ? (typeof newsItem.cover === 'string' ? newsItem.cover : newsItem.cover.link)
            : undefined;
        const coverImage = coverLink ? normalizeImageUrl(coverLink) : null;
        const finalImageUrl = coverImage || NEWS_PLACEHOLDER;

        return (
          <Link key={newsItem.id} href={`/news/${newsItem.id}`}>
            <Card
              className={styles.card}
              hoverable
              cover={
                <div className={styles.imageContainer}>
                  <Image
                    src={finalImageUrl}
                    alt={newsItem.title}
                    fill
                    className={styles.image}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    unoptimized
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = NEWS_PLACEHOLDER;
                    }}
                  />
                  {NewsItemModel.isFresh(newsItem) && (
                    <div className={styles.overlay}>
                      <Badge.Ribbon text="Новое" color="red" />
                    </div>
                  )}
                  {newsItem.isPremium && (
                    <div className={styles.premiumOverlay}>
                      <Tag color="gold" className={styles.premiumTag}>
                        Premium
                      </Tag>
                    </div>
                  )}
                </div>
              }
            >
              <div className={styles.content}>
                <h3 className={styles.title}>{newsItem.title}</h3>
                {newsItem.summary && (
                  <p className={styles.summary}>
                    {NewsItemModel.getExcerpt(newsItem, 120)}
                  </p>
                )}

                <div className={styles.meta}>
                  <div className={styles.authorInfo}>
                    <span className={styles.author}>{newsItem.author}</span>
                    <span className={styles.date}>
                      {NewsItemModel.getFormattedDate(newsItem)}
                    </span>
                  </div>
                  {NewsItemModel.getReadingTime(newsItem) && (
                    <Tag color="blue" className={styles.readingTime}>
                      {NewsItemModel.getReadingTime(newsItem)}
                    </Tag>
                  )}
                </div>

                {newsItem.tags && newsItem.tags.length > 0 && (
                  <div className={styles.tags}>
                    {newsItem.tags.slice(0, 3).map((tag, index) => (
                      <Tag key={index} color="purple">
                        {tag}
                      </Tag>
                    ))}
                    {newsItem.tags.length > 3 && (
                      <Tag color="default">
                        +{newsItem.tags.length - 3}
                      </Tag>
                    )}
                  </div>
                )}
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
};
