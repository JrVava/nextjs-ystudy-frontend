"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import "@/app/degrees/locations/locations.css";
import { LocationResultsCarousel } from "@/components/locations/LocationResultsCarousel";
import { getSubjectCourses, SubjectCourseTab } from "@/services/subject.service";
import { getRouteCourses, RouteCourseTab } from "@/services/filters.service";
import { BackendCourse } from "@/types/course";

type CarouselTab = SubjectCourseTab | RouteCourseTab;

interface SubjectsCoursesCarouselProps {
  mode?: "subject" | "route";
  initialTabs?: CarouselTab[];
  initialSubjects?: SubjectCourseTab[];
  initialCoursesData?: Record<string, BackendCourse[]>;
  initialActiveTab?: string;
  badge?: string;
  title?: string;
  description?: string;
}

export function SubjectsCoursesCarousel({
  mode = "subject",
  initialTabs,
  initialSubjects = [],
  initialCoursesData = {},
  initialActiveTab = "",
  badge,
  title,
  description,
}: SubjectsCoursesCarouselProps) {
  const seedTabs = initialTabs ?? initialSubjects;
  const [tabs, setTabs] = useState<CarouselTab[]>(seedTabs);
  const [tabsLoaded, setTabsLoaded] = useState<boolean>(seedTabs.length > 0);
  const [activeTab, setActiveTab] = useState<string>(
    initialActiveTab || seedTabs[0]?._id || ""
  );
  const [formattedCoursesData, setFormattedCoursesData] =
    useState<Record<string, BackendCourse[]>>(initialCoursesData);

  const isRouteMode = mode === "route";

  const fetchCollectionCourses = useCallback(
    async (tabId?: string) => {
      if (isRouteMode) {
        const res = await getRouteCourses(tabId);
        return { tabs: res.routes, courses: res.courses };
      }
      const res = await getSubjectCourses(tabId);
      return { tabs: res.subjects, courses: res.courses };
    },
    [isRouteMode]
  );

  useEffect(() => {
    if (tabs.length > 0 || tabsLoaded) return;

    let isMounted = true;

    fetchCollectionCourses()
      .then((res) => {
        if (!isMounted) return;
        if (res.tabs.length > 0) {
          setTabs(res.tabs);
          setActiveTab((prev) => prev || res.tabs[0]._id);
        }
      })
      .catch((err) => {
        console.error(`[SubjectsCoursesCarousel] Failed to load ${mode} tabs:`, err);
      })
      .finally(() => {
        if (isMounted) {
          setTabsLoaded(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [tabs.length, tabsLoaded, fetchCollectionCourses, mode]);

  useEffect(() => {
    if (!activeTab) return;
    if (formattedCoursesData[activeTab] !== undefined) return;

    let isMounted = true;

    fetchCollectionCourses(activeTab)
      .then((res) => {
        if (!isMounted) return;
        if (res.tabs.length > 0 && tabs.length === 0) {
          setTabs(res.tabs);
          setTabsLoaded(true);
        }
        setFormattedCoursesData((prev) => ({
          ...prev,
          [activeTab]: res.courses,
        }));
      })
      .catch((err) => {
        console.error(`[SubjectsCoursesCarousel] Failed to load courses for ${mode} ${activeTab}:`, err);
        if (isMounted) {
          setFormattedCoursesData((prev) => ({
            ...prev,
            [activeTab]: [],
          }));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeTab, formattedCoursesData, tabs.length, fetchCollectionCourses, mode]);

  const loading =
    (!tabsLoaded && tabs.length === 0) ||
    Boolean(activeTab && formattedCoursesData[activeTab] === undefined);

  const cities = useMemo(
    () =>
      tabs.map((tab) => ({
        id: tab._id,
        _id: tab._id,
        name: tab.title,
        slug: tab.title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        carouselDescription: `Popular ${tab.title} routes for mature students balancing work, family and study.`,
      })),
    [tabs]
  );

  const defaultBadge = isRouteMode ? "Study routes" : "Course results";
  const defaultTitle = isRouteMode ? "Available courses by study route." : "Available courses by subject.";
  const defaultDescription = isRouteMode
    ? "Explore flexible degree courses by study route. Select a route tab to compare options, entry requirements and study pathways."
    : "Explore flexible degree courses by subject area. Select a subject tab to compare options, entry requirements and study routes.";

  return (
    <section className="loc-section" id={isRouteMode ? "route-courses" : "subject-courses"}>
      <div className="wrap">
        <div className="loc-head">
          <div>
            <span className="eyebrow">{badge || defaultBadge}</span>
            <h2>{title || defaultTitle}</h2>
          </div>
          <p>{description || defaultDescription}</p>
        </div>

        <LocationResultsCarousel
          cities={cities}
          coursesData={formattedCoursesData}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          mode={mode}
          isLoading={loading}
        />
      </div>
    </section>
  );
}

export default SubjectsCoursesCarousel;
