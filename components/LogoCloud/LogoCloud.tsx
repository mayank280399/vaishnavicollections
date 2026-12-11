"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import styles from "./LogoCloud.module.css";

export type LogoIcon =
  | "amazon"
  | "flipkart"
  | "meesho"
  | "instagram"
  | "facebook"
  | "youtube"
  | "google";

export type LogoMarqueeItem = {
  name: string;
  icon: LogoIcon;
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
  eyebrow,
  items,
  suffixLabel,
  reverse = false,
  variant = "light",
  duration = 32,
}: LogoCloudProps) {
  if (!items.length) return null;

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
            <span className={styles.suffixLabel}>{suffixLabel}</span>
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
    <section
      aria-label={title}
      className={`${styles.section} ${variant === "dark" ? styles.dark : styles.light}`}
    >
      <div className={styles.heading}>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <h2 className={styles.title}>{title}</h2>
      </div>

      <div className={styles.viewport}>
        <div
          className={`${styles.track} ${reverse ? styles.reverse : ""}`}
          style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
        >
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
    </section>
  );
}
