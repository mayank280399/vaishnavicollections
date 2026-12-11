"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import styles from "./LogoCloud.module.css";

export type LogoMarqueeItem = {
  name: string;
  icon: string;
  href?: string | null;
  action?: string;
  status?: "active" | "coming-soon";
};

type LogoCloudProps = {
  title: string;
  eyebrow?: string;
  items: LogoMarqueeItem[];
  suffixLabel: string;
  reverse?: boolean;
  variant?: "light" | "dark";
  duration?: number;
};

export default function LogoCloud({
  title,
  items,
  suffixLabel,
  reverse = false,
  duration = 32,
}: LogoCloudProps) {
  if (!items.length) return null;

  const suffixImage = suffixLabel.toLowerCase().includes("seen")
    ? "/platform-logos/as-seen-on.png"
    : "/platform-logos/also-shop-on.png";
  const renderGroup = (duplicate: boolean) => (
    <div className={styles.marqueeGroup} aria-hidden={duplicate || undefined}>
      {items.map((item) => {
        const content = (
          <>
            <Image
              src={`/platform-logos/${item.icon}.png`}
              alt={duplicate ? "" : item.name}
              width={150}
              height={64}
              sizes="150px"
              className={styles.logo}
              draggable={false}
            />
            <Image
              src={suffixImage}
              alt=""
              aria-hidden="true"
              width={150}
              height={70}
              sizes="150px"
              className={styles.suffixGraphic}
              draggable={false}
            />
          </>
        );

        if (item.href && !duplicate) {
          return (
            <a
              key={item.name}
              className={styles.logoItem}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${item.action || `Visit ${item.name}`} (opens in a new tab)`}
            >
              {content}
            </a>
          );
        }

        return (
          <span
            key={item.name}
            className={`${styles.logoItem} ${!item.href ? styles.unavailable : ""}`}
            aria-label={duplicate ? undefined : `${item.name}: Coming soon`}
          >
            {content}
          </span>
        );
      })}
    </div>
  );

  return (
    <section aria-label={title} className={styles.section}>
      <div className={styles.viewport}>
        <div
          className={`${styles.track} ${reverse ? styles.reverse : ""}`}
          style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
        >
          {duplicatedItems.map((item, index) => {
            const duplicate = index >= items.length;
            const content = (
              <>
                <Image
                  src={item.icon}
                  alt={item.name}
                  width={150}
                  height={64}
                  sizes="150px"
                  className={styles.logo}
                  draggable={false}
                />
                <span className={styles.suffixLabel}>{suffixLabel}</span>
              </>
            );

            return item.href ? (
              <a
                key={`${item.name}-${index}`}
                className={styles.logoItem}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.action || `Visit ${item.name}`} (opens in a new tab)`}
                tabIndex={duplicate ? -1 : 0}
                aria-hidden={duplicate}
              >
                {content}
              </a>
            ) : (
              <span
                key={`${item.name}-${index}`}
                className={`${styles.logoItem} ${styles.unavailable}`}
                aria-label={`${item.name}: Coming soon`}
                aria-hidden={duplicate}
              >
                {content}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
