import { getBannerBySlug, type BannerData } from "@/services/banner.service";
import "@/app/degrees/degrees.css";

import { getMediaUrl } from "@/lib/utils";
import React from "react";
import { LocationsMapPanel } from "./LocationsMapPanel";

const DEFAULT_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2200&q=85";

function isVideoMediaUrl(url?: string | null): boolean {
  if (!url) return false;
  if (url.startsWith("data:video/")) return true;
  const cleanUrl = url.split(/[?#]/)[0].toLowerCase();
  return /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(cleanUrl);
}

function resolveBannerMedia(
  banner: BannerData | null,
  fallbackBgImage?: string,
  fallbackBgVideo?: string,
  defaultImage: string = ""
): { imageUrl: string; videoUrl: string; posterUrl?: string } {
  const fallbackImg = fallbackBgImage && !isVideoMediaUrl(fallbackBgImage) ? fallbackBgImage : "";
  const fallbackVid =
    fallbackBgVideo || (fallbackBgImage && isVideoMediaUrl(fallbackBgImage) ? fallbackBgImage : "");

  if (banner?.isActive) {
    const explicitVideo = getMediaUrl(
      banner.background?.videoUrl,
      banner.background?.fullVideoUrl || banner.fullVideoUrl
    );
    const primaryMedia = getMediaUrl(banner.background?.imageUrl, banner.fullImageUrl);

    if (explicitVideo) {
      return {
        videoUrl: explicitVideo,
        imageUrl: "",
        posterUrl: !isVideoMediaUrl(primaryMedia) ? primaryMedia || fallbackImg || undefined : fallbackImg || undefined,
      };
    }

    if (primaryMedia) {
      if (banner.background?.mediaType === "video" || isVideoMediaUrl(primaryMedia)) {
        return {
          videoUrl: primaryMedia,
          imageUrl: "",
          posterUrl: fallbackImg || undefined,
        };
      }
      return { videoUrl: "", imageUrl: primaryMedia };
    }
  }

  if (fallbackVid) {
    return {
      videoUrl: fallbackVid,
      imageUrl: "",
      posterUrl: fallbackImg || undefined,
    };
  }

  return {
    videoUrl: "",
    imageUrl: fallbackImg || defaultImage,
  };
}

function BannerBackgroundMedia({
  className,
  imageUrl,
  videoUrl,
  posterUrl,
}: {
  className: string;
  imageUrl: string;
  videoUrl: string;
  posterUrl?: string;
}) {
  if (videoUrl) {
    return (
      <video
        className={className}
        src={videoUrl}
        poster={posterUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
    );
  }

  if (imageUrl) {
    return <img className={className} src={imageUrl} alt="" />;
  }

  return null;
}

interface BannerProps {
  slug: string;
  children?: React.ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
  fallbackBadgeText?: string;
  fallbackBgImage?: string;
  fallbackBgVideo?: string;
  fallbackRightCard?: {
    layoutType: 'stacked-cards' | 'stats-highlight' | 'grid-2x2' | 'list-items' | 'guide-hero' | 'none';
    title?: string;
    description?: string;
    mainValue?: string;
    items?: Array<{
      title?: string;
      subtitle?: string;
      description?: string;
      value?: string;
      icon?: string;
    }>;
  };
  childrenPosition?: 'left' | 'bottom';
  isGuideHero?: boolean;
}

export async function Banner({
  slug,
  children,
  fallbackTitle,
  fallbackDescription,
  fallbackBadgeText,
  fallbackBgImage,
  fallbackBgVideo,
  fallbackRightCard,
  childrenPosition,
  isGuideHero
}: BannerProps) {
  const banner = await getBannerBySlug(slug);
  if (slug === "study-locations") {
    const media = resolveBannerMedia(banner, fallbackBgImage, fallbackBgVideo, DEFAULT_BANNER_IMAGE);
    const eyebrow =
      (banner?.isActive && banner?.leftContent?.badgeText) ||
      fallbackBadgeText ||
      "Study locations · YStudy";
    const title =
      (banner?.isActive && banner?.leftContent?.title) ||
      fallbackTitle ||
      "Find a degree that fits where you live.";
    const description =
      (banner?.isActive && banner?.leftContent?.description) ||
      fallbackDescription ||
      "Explore study locations, discover relevant courses and consider how attendance and travel fit around your life.";

    return (
      <section className="sbjhero ys227-sbjhero">
        <BannerBackgroundMedia className="bg" {...media} />
        <div className="sc"></div>
        <div className="in ys227-hero-inner">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="lead">{description}</p>
          {children || (
            <div className="btnrow">
              <a className="sbtn white" href="#explore-cities">
                Explore locations ↓
              </a>
              <a className="sbtn ghost" href="#courses">
                Find courses
              </a>
            </div>
          )}
        </div>
        <LocationsMapPanel />
      </section>
    );
  }

  const isGuideHeroActive = isGuideHero || banner?.rightCard?.layoutType === "guide-hero" || fallbackRightCard?.layoutType === "guide-hero";

  if (isGuideHeroActive) {
    const title = banner?.leftContent?.title || fallbackTitle;
    const kicker = banner?.leftContent?.badgeText || fallbackBadgeText;
    const description = banner?.leftContent?.description || fallbackDescription;

    const rightCard = (banner?.rightCard || fallbackRightCard || {}) as { title?: string; items?: any[] };
    const snapshotTitle = rightCard.title || "Snapshot";
    const snapshotItems = rightCard.items || [];

    return (
      <section className="section">
        <div className="yds-hero yds-guide-hero">
          <div>
            {kicker && <span className="kicker">{kicker}</span>}
            {title && <h1>{title}</h1>}
            {description && <p>{description}</p>}
            {children}
          </div>
          <div className="yds-snapshot">
            <h2>{snapshotTitle}</h2>
            <div className="yds-snapshot-grid">
              {(snapshotItems.length > 0 ? snapshotItems : [
                { title: "Free", subtitle: "guidance" },
                { title: "Funding", subtitle: "check" },
                { title: "Route", subtitle: "match" },
                { title: "Apply", subtitle: "support" }
              ]).map((item: any, idx: number) => (
                <div key={idx}>
                  <b>{item.title || item.value}</b>
                  <span>{item.subtitle || item.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }


  if (!banner || !banner.isActive) {
    const isHome = slug === "home";
    const title = fallbackTitle || (isHome ? "Find a degree that builds your bright future." : `${slug.charAt(0).toUpperCase() + slug.slice(1)} — Guidance & Support`);
    const description = fallbackDescription || (isHome
      ? "Compare courses, Student Finance and flexible study routes before you apply — built for mature students and career changers."
      : "Access professional guidance and find flexible pathways matching your personal work and life schedules.");
    const eyebrow = fallbackBadgeText || (isHome ? "Free guidance for working adults" : "YStudy Portal");
    const media = resolveBannerMedia(
      null,
      fallbackBgImage,
      fallbackBgVideo,
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2000&q=85"
    );

    const renderInLeft = childrenPosition === 'left' || isHome;
    const renderInBottom = !renderInLeft;

    const hasLeft = !!(title || description || eyebrow || children);
    const hasRight = isHome || !!(fallbackRightCard && fallbackRightCard.layoutType && fallbackRightCard.layoutType !== 'none');

    return (
      <section className={`hhero${(!hasLeft && !hasRight) ? ' only-bg' : ''}${hasLeft && !hasRight ? ' only-left' : ''}`}>
        <BannerBackgroundMedia className="hbg" {...media} />
        <div className="hscrim" ></div>
        <div className="hinner">
          {hasLeft && (
            <div className="hcopy">
              {eyebrow && <span className={`${isHome ? 'eyebrow glass' : 'dsx-eyebrow'}`} style={{ marginBottom: "24px" }}>{eyebrow}</span>}
              {title && <h1>{title}</h1>}
              {description && <p className="lead">{description}</p>}
              {renderInLeft && children}
            </div>
          )}

          {isHome ? (
            <div className="hcards">
              <a className="hcard light" href="/tools/english-level-checker">
                <span className="hk">English check</span>
                <b>Take the English test</b>
                <p>2-min level check — see if you meet course requirements.</p>
                <span className="go">Start test →</span>
              </a>
              <div className="hcard dark">
                <span className="hk">Free adviser support</span>
                <b>Not sure what to choose?</b>
                <p>Book a free adviser call before applying.</p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <a className="btn orange sm" href="/lead/adviser-call">Book call</a>
                  <a className="btn white sm" href="/lead/contact-adviser">WhatsApp</a>
                </div>
              </div>
            </div>
          ) : (
            fallbackRightCard && fallbackRightCard.layoutType && fallbackRightCard.layoutType !== 'none' && (
              <div className={`${fallbackRightCard.layoutType === 'list-items' ? 'tlh' : 'hcards-container'}`}>
                {fallbackRightCard.layoutType === 'list-items' && fallbackRightCard.items ? (
                  <div className="loc-glass tlpanel">
                    <div className="tph">{fallbackRightCard.title || 'Sample result'}</div>
                    {fallbackRightCard.mainValue && <div className="big">{fallbackRightCard.mainValue}</div>}
                    <div className="sub">{fallbackRightCard.description || ''}</div>
                    <div className="tlgrid loc-mini-list">
                      {fallbackRightCard.items.map((item, idx) => (
                        <div className="c loc-mini" key={idx}>
                          <b>{item.value || item.title || '0%'}</b>
                          <span>{item.description || item.subtitle || item.title || ''}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="banner-card">
                    {fallbackRightCard.title && (
                      <h3 className="card-title">{fallbackRightCard.title}</h3>
                    )}
                    {fallbackRightCard.description && (
                      <p className="card-description">{fallbackRightCard.description}</p>
                    )}

                    {fallbackRightCard.layoutType === 'stacked-cards' && fallbackRightCard.items && (
                      <div className="layout-stacked-cards">
                        {fallbackRightCard.items.map((item, idx) => (
                          <div key={idx} className="stacked-card-item">
                            {item.subtitle && (
                              <div className="item-subtitle">{item.subtitle}</div>
                            )}
                            <div className="item-title">{item.title}</div>
                            {item.description && (
                              <div className="item-desc">{item.description}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {fallbackRightCard.layoutType === 'grid-2x2' && fallbackRightCard.items && (
                      <div className="layout-grid-2x2">
                        {fallbackRightCard.items.map((item, idx) => (
                          <div key={idx} className="grid-item">
                            <div className="grid-item-title">{item.title}</div>
                            <div className="grid-item-value">{item.value || item.subtitle || '—'}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {fallbackRightCard.layoutType === 'stats-highlight' && (
                      <div className="layout-stats-highlight">
                        {
                          (fallbackRightCard?.mainValue !== '' && fallbackRightCard?.mainValue !== undefined) &&
                          <div>
                            <div className="stats-label">{fallbackRightCard.mainValue ? "Highlights" : "0"}</div>
                            <div className="stats-value">{fallbackRightCard.mainValue || ''}</div>
                          </div>
                        }
                        {fallbackRightCard.items && (
                          <div className="stats-subgrid">
                            {fallbackRightCard.items.map((item, idx) => (
                              <div key={idx} className="stats-subitem">
                                <div className="stats-subitem-val">{item.value || item.title || '£0'}</div>
                                <div className="stats-subitem-lbl">{item.subtitle || item.description || 'Stat'}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          )}

          {renderInBottom && children && (
            <div className="hfull-width">
              {children}
            </div>
          )}
        </div>
      </section>
    );
  }

  const { leftContent, rightCard, background } = banner;
  const media = resolveBannerMedia(banner, fallbackBgImage, fallbackBgVideo);
  const isHome = slug === "home";
  const renderInLeft = childrenPosition === 'left' || isHome;
  const renderInBottom = !renderInLeft;

  const hasLeft = !!(leftContent?.title || leftContent?.description || leftContent?.badgeText || children);
  const hasRight = slug === "home" || !!(rightCard && rightCard.layoutType && rightCard.layoutType !== 'none');

  return (
    <section className={`loc-hero hhero${(!hasLeft && !hasRight) ? ' only-bg' : ''}${hasLeft && !hasRight ? ' only-left' : ''}`}>
      <BannerBackgroundMedia className="hbg" {...media} />
      <div
        className="hscrim"
        style={{
          background: background?.bgColor || undefined
        }}
      ></div>
      <div className="hinner">
        {/* Left Column (Main Copy & Page Specific controls/widgets) */}
        {hasLeft && (
          <div className="hcopy">
            {leftContent.badgeText && (
              <span className={`${isHome ? 'eyebrow glass' : 'dsx-eyebrow'}`} style={{ marginBottom: "24px" }}>
                {leftContent.badgeText}
              </span>
            )}
            {leftContent.title && <h1>{leftContent.title}</h1>}
            {leftContent.description && (
              <p className="lead">{leftContent.description}</p>
            )}
            {leftContent.sfeText && (
              <div className="sfe" style={{ marginTop: "18px" }}>
                <span className="ck">✓</span>
                <span>
                  {leftContent.sfeText}{" "}
                  {leftContent.sfeLinkText && (
                    <a href={leftContent.sfeLinkUrl || "/funding"}>
                      {leftContent.sfeLinkText}
                    </a>
                  )}
                </span>
              </div>
            )}
            {renderInLeft && children}
          </div>
        )}

        <div>
          {/* Right Column (Adaptive Side Card) */}
          {slug === "home" ? (
            <div className="hcards">
              <a className="hcard light" href="/tools/english-level-checker">
                <span className="hk">{rightCard?.items?.[0]?.subtitle || "English check"}</span>
                <b>{rightCard?.items?.[0]?.title || "Take the English test"}</b>
                <p>{rightCard?.items?.[0]?.description || "2-min level check — see if you meet course requirements."}</p>
                <span className="go">{rightCard?.items?.[0]?.value || "Start test →"}</span>
              </a>
              <div className="hcard dark">
                <span className="hk">{rightCard?.items?.[1]?.subtitle || "Free adviser support"}</span>
                <b>{rightCard?.items?.[1]?.title || "Not sure what to choose?"}</b>
                <p>{rightCard?.items?.[1]?.description || "Book a free adviser call before applying."}</p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <a className="btn orange sm" href="/lead/adviser-call">Book call</a>
                  <a className="btn white sm" href="/lead/contact-adviser">WhatsApp</a>
                </div>
              </div>
            </div>
          ) : (
            rightCard && rightCard.layoutType && rightCard.layoutType !== 'none' && (
              <div className={`${rightCard.layoutType === 'list-items' ? 'tlh' : 'hcards-container'}`}>
                {rightCard.layoutType === 'list-items' && rightCard.items ? (
                  <div className="loc-glass tlpanel">
                    <div className="tph">{rightCard.title || 'Sample result'}</div>
                    {rightCard.mainValue && <div className="big">{rightCard.mainValue}</div>}
                    <div className="sub">{rightCard.description || ''}</div>
                    <div className="tlgrid loc-mini-list">
                      {rightCard.items.map((item, idx) => (
                        <div className="c loc-mini" key={idx}>
                          <b>{item.value || item.title || '0%'}</b>
                          <span>{item.description || item.subtitle || item.title || ''}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="banner-card">
                    {rightCard.title && (
                      <h3 className="card-title">{rightCard.title}</h3>
                    )}
                    {rightCard.description && (
                      <p className="card-description">{rightCard.description}</p>
                    )}

                    {rightCard.layoutType === 'stacked-cards' && rightCard.items && (
                      <div className="layout-stacked-cards">
                        {rightCard.items.map((item, idx) => (
                          <div key={idx} className="stacked-card-item">
                            {item.subtitle && (
                              <div className="item-subtitle">{item.subtitle}</div>
                            )}
                            <div className="item-title">{item.title}</div>
                            {item.description && (
                              <div className="item-desc">{item.description}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {rightCard.layoutType === 'grid-2x2' && rightCard.items && (
                      <div className="layout-grid-2x2">
                        {rightCard.items.map((item, idx) => (
                          <div key={idx} className="grid-item">
                            <div className="grid-item-title">{item.title}</div>
                            <div className="grid-item-value">{item.value || item.subtitle || '—'}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {rightCard.layoutType === 'stats-highlight' && (
                      <div className="layout-stats-highlight">
                        {
                          (fallbackRightCard?.mainValue !== '' && fallbackRightCard?.mainValue !== undefined) &&
                          <div>
                            <div className="stats-label">{rightCard.mainValue ? "Highlights" : ""}</div>
                            <div className="stats-value">{rightCard.mainValue || '~£0'}</div>
                          </div>
                        }
                        {rightCard.items && (
                          <div className="stats-subgrid">
                            {rightCard.items.map((item, idx) => (
                              <div key={idx} className="stats-subitem">
                                <div className="stats-subitem-val">{item.value || item.title || '£0'}</div>
                                <div className="stats-subitem-lbl">{item.subtitle || item.description || 'Stat'}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          )}
        </div>

        {renderInBottom && children && (
          <div className="hfull-width">
            {children}
          </div>
        )}
      </div>
    </section >
  );
}

export default Banner;
