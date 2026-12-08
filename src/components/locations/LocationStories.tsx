"use client";

import React, { useState, useEffect } from "react";
import { getStudentStoriesList, type StudentStoryItem } from "@/services/student-story.service";

export interface LocationStoriesProps {
  data?: {
    badge?: string;
    title?: string;
    description?: string;
    status?: boolean;
  };
  badge?: string;
  title?: string;
  description?: string;
  status?: boolean;
  stories?: StudentStoryItem[] | any[];
  initialStories?: StudentStoryItem[] | null;
}

export function LocationStories({
  data,
  badge,
  title,
  description,
  status,
  stories: propStories,
  initialStories,
}: LocationStoriesProps) {
  const [internalStories, setInternalStories] = useState<StudentStoryItem[]>(
    propStories || initialStories || []
  );

  useEffect(() => {
    if (propStories && propStories.length > 0) {
      setInternalStories(propStories);
      return;
    }

    if (!initialStories || initialStories.length === 0) {
      let isMounted = true;
      getStudentStoriesList()
        .then((res) => {
          if (isMounted && res && res.length > 0) {
            setInternalStories(res);
          }
        })
        .catch((err) => {
          console.error("[LocationStories] Error loading student stories:", err);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [propStories, initialStories]);

  const sectionStatus = data !== undefined ? data.status : status;
  if (sectionStatus === false) return null;

  const finalBadge = data?.badge ?? badge ?? "Student stories";
  const finalTitle = data?.title ?? title ?? "Adult learners choose locations for real-life reasons.";
  const finalDescription =
    data?.description ??
    description ??
    "Short, location-based stories help students imagine how study could fit around work, family and travel.";

  const displayStories = propStories && propStories.length > 0 ? propStories : internalStories;

  if (!displayStories || displayStories.length === 0) {
    return null;
  }

  return (
    <section className="v705-sec ys24-stories" id="stories">
      <div className="container">
        <div className="ys24-stories-heading">
          <div>
            <span className="v705-kicker">{finalBadge}</span>
            <h2>{finalTitle}</h2>
            <p>{finalDescription}</p>
          </div>
          <a className="ys24-stories-link" href="/apply/">Explore your options →</a>
        </div>
        <div className="ys24-story-grid">
          {displayStories.map((s: any, idx: number) => {
            const authorName = s.name || "";
            const subtitle =
              s.location ||
              (s.subject && s.year
                ? `${s.subject} · ${s.year}`
                : s.subject || s.year || (s.age ? `${s.age} yrs` : ""));
            const storyText = s.description || "";
            const imageUrl = s.fullImageUrl || s.image || "";
            const badge = s.badge || "";

            return (
              <article key={s._id || idx} className="ys24-story">
                {imageUrl && (
                  <img src={imageUrl} alt={authorName} loading="lazy" />
                )}
                <div className="ys24-story-content">
                  <span className="ys24-story-pill">{badge}</span>
                  <h3>{authorName}</h3>
                  <p>{storyText}</p>
                  <span className="ys24-story-subject">{subtitle ? `${subtitle}` : ""}</span>
                </div>
              </article>
            );
          })}
        </div>
        <p className="ys24-stories-note">Illustrative images and scenarios. No personal endorsement or verified student
          outcome is implied.</p>
      </div>
    </section>
  );
}

export const StudentStories = LocationStories;
export default LocationStories;
