"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LocationResultsCarousel } from "@/components/locations/LocationResultsCarousel";
import { getSubjectCourses, SubjectCourseTab } from "@/services/subject.service";
import { BackendCourse } from "@/types/course";

interface SubjectsCoursesCarouselProps {
  initialSubjects?: SubjectCourseTab[];
  initialCoursesData?: Record<string, BackendCourse[]>;
  initialActiveTab?: string;
  badge?: string;
  title?: string;
  description?: string;
}

export function SubjectsCoursesCarousel({
  initialSubjects = [],
  initialCoursesData = {},
  initialActiveTab = "",
  badge,
  title,
  description,
}: SubjectsCoursesCarouselProps) {
  const [subjects, setSubjects] = useState<SubjectCourseTab[]>(initialSubjects);
  const [subjectsLoaded, setSubjectsLoaded] = useState<boolean>(initialSubjects.length > 0);
  const [activeTab, setActiveTab] = useState<string>(
    initialActiveTab || initialSubjects[0]?._id || ""
  );
  const [formattedCoursesData, setFormattedCoursesData] =
    useState<Record<string, BackendCourse[]>>(initialCoursesData);

  useEffect(() => {
    if (subjects.length > 0 || subjectsLoaded) return;

    let isMounted = true;

    getSubjectCourses()
      .then((res) => {
        if (!isMounted) return;
        if (res.subjects.length > 0) {
          setSubjects(res.subjects);
          setActiveTab((prev) => prev || res.subjects[0]._id);
        }
      })
      .catch((err) => {
        console.error("[SubjectsCoursesCarousel] Failed to load subjects:", err);
      })
      .finally(() => {
        if (isMounted) {
          setSubjectsLoaded(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [subjects.length, subjectsLoaded]);

  useEffect(() => {
    if (!activeTab) return;
    if (formattedCoursesData[activeTab] !== undefined) return;

    let isMounted = true;

    getSubjectCourses(activeTab)
      .then((res) => {
        if (!isMounted) return;
        if (res.subjects.length > 0 && subjects.length === 0) {
          setSubjects(res.subjects);
          setSubjectsLoaded(true);
        }
        setFormattedCoursesData((prev) => ({
          ...prev,
          [activeTab]: res.courses,
        }));
      })
      .catch((err) => {
        console.error(`[SubjectsCoursesCarousel] Failed to load courses for subject ${activeTab}:`, err);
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
  }, [activeTab, formattedCoursesData, subjects.length]);

  const loading =
    (!subjectsLoaded && subjects.length === 0) ||
    Boolean(activeTab && formattedCoursesData[activeTab] === undefined);

  const cities = useMemo(
    () =>
      subjects.map((subject) => ({
        id: subject._id,
        _id: subject._id,
        name: subject.title,
        slug: subject.title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        carouselDescription: `Popular flexible routes for adult learners aiming for management, finance and leadership careers.`,
      })),
    [subjects]
  );

  return (
    <section className="loc-section" id="subject-courses">
      <div className="wrap">
        <div className="loc-head">
          <div>
            <span className="eyebrow">{badge || "Course results"}</span>
            <h2>{title || "Available courses by subject."}</h2>
          </div>
          <p>
            {description ||
              "Explore flexible degree courses by subject area. Select a subject tab to compare options, entry requirements and study routes."}
          </p>
        </div>

        <LocationResultsCarousel
          cities={cities}
          coursesData={formattedCoursesData}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          mode="subject"
          isLoading={loading}
        />
      </div>
    </section>
  );
}

export default SubjectsCoursesCarousel;
