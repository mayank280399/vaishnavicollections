"use client";

import type { ComponentType, CSSProperties } from "react";
import {
  FaAmazon,
  FaFacebookF,
  FaGoogle,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";
import styles from "./LogoCloud.module.css";

type LogoIcon =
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
  reverse?: boolean;
  variant?: "light" | "dark";
  duration?: number;
};

type LogoComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

function FlipkartWordmark({ className }: { className?: string }) {
  return <span className={`${className ?? ""} font-extrabold italic tracking-tight text-[#2874f0]`}>Flipkart</span>;
}

function MeeshoWordmark({ className }: { className?: string }) {
  return <span className={`${className ?? ""} font-extrabold tracking-tight text-[#9f2089]`}>meesho</span>;
}

const icons: Record<LogoIcon, LogoComponent> = {
  amazon: FaAmazon,
  flipkart: FlipkartWordmark,
  meesho: MeeshoWordmark,
  instagram: FaInstagram,
  facebook: FaFacebookF,
  youtube: FaYoutube,
  google: FaGoogle,
};

export default function LogoCloud({
  title,
  eyebrow,
  items,
  reverse = false,
  variant = "light",
  duration = 32,
}: LogoCloudProps) {
  if (!items.length) return null;

  const duplicatedItems = [...items, ...items];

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
          {duplicatedItems.map((item, index) => {
            const Icon = icons[item.icon];
            const duplicate = index >= items.length;
            const content = (
              <>
                <Icon className={styles.logo} aria-hidden="true" />
                <span className={styles.hoverLabel}>
                  {item.href ? item.action || `Visit ${item.name}` : item.status === "coming-soon" ? "Coming Soon" : item.name}
                </span>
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
