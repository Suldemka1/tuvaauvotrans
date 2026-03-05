'use client';

import { Card } from 'antd';
import Image from 'next/image';
import Link from 'next/link';
import type { NewsItem } from '@/models';
import { NewsItemModel } from '@/models';
import { normalizeImageUrl, NEWS_PLACEHOLDER } from '@/utils/imageUtils';
import styles from './NewsSection.module.css';

interface NewsSectionProps {
  news: NewsItem[];
}

export const NewsSection = ({ news }: NewsSectionProps) => {
  const latestNews = news.slice(0, 5);
  const heroItem = latestNews[0];
  const sideItems = latestNews.slice(1, 5);
  const sideTall = sideItems[0];
  const bottomItems = sideItems.slice(1);
  const bottomLeft = bottomItems.slice(0, 2);
  const bottomRight = bottomItems[2];
  const getCoverLink = (item: NewsItem | undefined) =>
    item?.cover ? (typeof item.cover === 'string' ? item.cover : item.cover.link) : undefined;

  return (
    <Card className={styles.news}>
      <div className={styles['news__header']}>
        <Link href="/news">
          <span className={styles['news__link']}>Все новости →</span>
        </Link>
      </div>
      <div className={styles['news__layout']}>
        {heroItem && (
          <Link href={`/news/${heroItem.id}`} className={styles['news__hero']}>
            <div className={styles['news__hero-image']}>
              <Image
                src={normalizeImageUrl(getCoverLink(heroItem)) || NEWS_PLACEHOLDER}
                alt={heroItem.title}
                fill
                className={styles['news__image']}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 70vw, 70vw"
                unoptimized
                priority
              />
              <div className={styles['news__hero-overlay']}>
                <h3 className={styles['news__hero-title']}>{heroItem.title}</h3>
                <p className={styles['news__hero-summary']}>
                  {NewsItemModel.getExcerpt(heroItem, 160)}
                </p>
                <div className={styles['news__item-meta']}>
                  <span className={styles['news__item-date']}>
                    {NewsItemModel.getFormattedDate(heroItem)}
                  </span>
                  <span className={styles['news__item-author']}>{heroItem.author}</span>
                </div>
              </div>
            </div>
          </Link>
        )}

        {sideTall && (
          <Link href={`/news/${sideTall.id}`} className={styles['news__side-tall']}>
            <div className={styles['news__side-image']}>
              <Image
                src={normalizeImageUrl(getCoverLink(sideTall)) || NEWS_PLACEHOLDER}
                alt={sideTall.title}
                fill
                className={styles['news__image']}
                sizes="(max-width: 768px) 100vw, 25vw"
                unoptimized
              />
            </div>
            <div className={styles['news__side-content']}>
              <h4 className={styles['news__side-title']}>{sideTall.title}</h4>
              <div className={styles['news__item-meta']}>
                <span className={styles['news__item-date']}>
                  {NewsItemModel.getFormattedDate(sideTall)}
                </span>
                <span className={styles['news__item-author']}>{sideTall.author}</span>
              </div>
            </div>
          </Link>
        )}
      </div>

      {bottomItems.length > 0 && (
        <div className={styles['news__bottom']}>
          <div className={styles['news__bottom-left']}>
            {bottomLeft.map((item) => (
              <Link key={item.id} href={`/news/${item.id}`} className={styles['news__mini-card']}>
                <div className={styles['news__mini-image']}>
                  <Image
                    src={normalizeImageUrl(getCoverLink(item)) || NEWS_PLACEHOLDER}
                    alt={item.title}
                    fill
                    className={styles['news__image']}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized
                  />
                </div>
                <div className={styles['news__mini-content']}>
                  <h4 className={styles['news__mini-title']}>{item.title}</h4>
                  <div className={styles['news__item-meta']}>
                    <span className={styles['news__item-date']}>
                      {NewsItemModel.getFormattedDate(item)}
                    </span>
                    <span className={styles['news__item-author']}>{item.author}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {bottomRight && (
            <Link key={bottomRight.id} href={`/news/${bottomRight.id}`} className={styles['news__mini-card']}>
              <div className={styles['news__mini-image']}>
                <Image
                  src={normalizeImageUrl(getCoverLink(bottomRight)) || NEWS_PLACEHOLDER}
                  alt={bottomRight.title}
                  fill
                  className={styles['news__image']}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  unoptimized
                />
              </div>
              <div className={styles['news__mini-content']}>
                <h4 className={styles['news__mini-title']}>{bottomRight.title}</h4>
                <div className={styles['news__item-meta']}>
                  <span className={styles['news__item-date']}>
                    {NewsItemModel.getFormattedDate(bottomRight)}
                  </span>
                  <span className={styles['news__item-author']}>{bottomRight.author}</span>
                </div>
              </div>
            </Link>
          )}
        </div>
      )}
    </Card>
  );
};
