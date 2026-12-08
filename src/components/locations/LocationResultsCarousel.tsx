"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { CourseCard } from "@/components/degrees/CourseCard";
import { BackendCourse } from "@/types/course";
import { getCoursesByLocationId } from "@/services/location.service";

interface CityTab {
  id: string;
  name: string;
  slug?: string;
  _id?: string;
  carouselDescription?: string;
}

interface LocationResultsCarouselProps {
  cities: CityTab[];
  coursesData?: Record<string, BackendCourse[]>;
  initialTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  mode?: "location" | "subject" | "route";
  isLoading?: boolean;
  viewAllHref?: string;
}

export function LocationResultsCarousel({
  cities = [],
  coursesData = {},
  initialTab = "london",
  activeTab: controlledActiveTab,
  onTabChange,
  mode = "location",
  isLoading = false,
  viewAllHref,
}: LocationResultsCarouselProps) {
  const [internalActiveTab, setInternalActiveTab] = useState<string>(initialTab);
  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;
  const carouselRef = useRef<HTMLDivElement>(null);

  const [locationCourses, setLocationCourses] = useState<Record<string, BackendCourse[]>>({});

  const isSubjectMode = mode === "subject";
  const isRouteMode = mode === "route";
  const isExternalMode = isSubjectMode || isRouteMode;

  const activeCity =
    cities.find(
      (c) =>
        c.id === activeTab ||
        c._id === activeTab ||
        c.slug === activeTab ||
        c.name.toLowerCase() === activeTab.toLowerCase()
    ) ||
    cities[0] ||
    (isExternalMode ? undefined : { id: "london", name: "London" });

  const handleTabClick = (tabId: string) => {
    setInternalActiveTab(tabId);
    onTabChange?.(tabId);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0 });
    }
  };

  const activeCacheKey = activeCity
    ? activeCity.id || activeCity.slug || activeCity.name.toLowerCase()
    : "";
  const activeLocationFetchId = activeCity
    ? activeCity._id || activeCity.slug || activeCity.id || activeCity.name.toLowerCase()
    : "";
  const activeCityName = activeCity?.name || "";

  useEffect(() => {
    if (isExternalMode || !activeCacheKey) return;

    // If courses are already cached for this location, skip network call
    if (locationCourses[activeCacheKey] !== undefined) return;

    let isMounted = true;

    getCoursesByLocationId(activeLocationFetchId)
      .then((courses) => {
        if (isMounted) {
          setLocationCourses((prev) => ({
            ...prev,
            [activeCacheKey]: courses,
          }));
        }
      })
      .catch((err) => {
        console.error(`[LocationResultsCarousel] Failed to load courses for ${activeCityName}`, err);
        if (isMounted) {
          setLocationCourses((prev) => ({
            ...prev,
            [activeCacheKey]: [],
          }));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isExternalMode, activeCacheKey, activeLocationFetchId, activeCityName, locationCourses]);

  if (!activeCity) {
    const loadingText = isRouteMode ? "Loading study routes and courses..." : "Loading subjects and courses...";
    const emptyText = isRouteMode ? "No study routes available currently." : "No subjects available currently.";

    return (
      <div className="location-results" data-location-tabs>
        <p style={{ padding: "24px", color: "#46566f", gridColumn: "1 / -1" }}>
          {isLoading ? loadingText : emptyText}
        </p>
      </div>
    );
  }

  const cacheKey = activeCacheKey;
  const currentCourses = isExternalMode
    ? (coursesData[activeCity.id] ??
      (activeCity._id ? coursesData[activeCity._id] : undefined) ??
      coursesData[activeCity.name.toLowerCase()] ??
      [])
    : (locationCourses[cacheKey] ??
      coursesData[activeCity.id] ??
      coursesData[activeCity.name.toLowerCase()] ??
      []);

  const effectiveLoading = isLoading || (!isExternalMode && locationCourses[cacheKey] === undefined);

  const resolvedViewAllHref =
    viewAllHref ||
    (isRouteMode
      ? `/degrees?route=${encodeURIComponent(activeCity.slug || activeCity.name)}`
      : isSubjectMode
        ? `/degrees?subject=${encodeURIComponent(activeCity.slug || activeCity.name)}`
        : "/degrees#results");

  const handleScroll = (direction: "prev" | "next") => {
    if (!carouselRef.current) return;
    const scrollAmount = Math.max(300, Math.round(carouselRef.current.clientWidth * 0.8));
    carouselRef.current.scrollBy({
      left: direction === "next" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  };

  const tabListLabel = isRouteMode
    ? "Choose study route"
    : isSubjectMode
      ? "Choose subject"
      : "Choose location";

  const defaultCarouselDescription = isExternalMode
    ? `Popular ${activeCity.name} routes for mature students balancing work, family and study.`
    : `Popular routes for mature students who can travel into ${activeCity.name} for flexible or blended study.`;

  return (
    <div className="location-results" data-location-tabs>
      <div className="location-tabs" role="tablist" aria-label={tabListLabel}>
        {cities.map((city) => {
          const isActive =
            activeTab === city.id ||
            (city._id !== undefined && activeTab === city._id) ||
            activeTab === city.slug ||
            activeTab.toLowerCase() === city.name.toLowerCase();

          return (
            <button
              key={city.id}
              className={`location-tab ${isActive ? "active" : ""}`}
              type="button"
              onClick={() => handleTabClick(city.id)}
            >
              {city.name}
            </button>
          );
        })}
      </div>

      <div className="location-course-panel active" role="tabpanel">
        <div className="location-title-row">
          <div>
            <h3 style={{ textTransform: "capitalize" }}>{activeCity.name} courses</h3>
            <p>
              {activeCity.carouselDescription || defaultCarouselDescription}
            </p>
          </div>
          <div className="carousel-controls">
            <Link className="loc-btn blue" href={resolvedViewAllHref}>
              View all {activeCity.name} courses →
            </Link>
            <button
              className="carousel-btn"
              type="button"
              onClick={() => handleScroll("prev")}
              aria-label="Previous courses"
            >
              ‹
            </button>
            <button
              className="carousel-btn"
              type="button"
              onClick={() => handleScroll("next")}
              aria-label="Next courses"
            >
              ›
            </button>
          </div>
        </div>

        <div className="carousel-wrap">
          <div className="medium-course-grid" ref={carouselRef} data-course-carousel>
            {effectiveLoading && currentCourses.length === 0 ? (
              <p style={{ padding: "24px 0", color: "#46566f" }}>
                Loading courses for {activeCity.name}...
              </p>
            ) : currentCourses.length > 0 ? (
              currentCourses.map((course, idx) => (
                <CourseCard
                  key={course._id || course.slug || idx}
                  course={
                    isExternalMode
                      ? course
                      : {
                        ...course,
                        location: course.location || activeCity.name,
                      }
                  }
                  variant="mini"
                  showPills={false}
                  infoMode={isExternalMode ? "entryRequirement" : "default"}
                />
              ))
            ) : (
              <p style={{ padding: "24px 0", color: "#46566f" }}>
                No courses available for {activeCity.name} currently.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LocationResultsCarousel;
