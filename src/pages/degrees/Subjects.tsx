import { getCMSPageContent } from "@/services/cms.service";
import "@/app/degrees/v735.css";
import "@/app/degrees/locations/locations.css";
import Link from "next/link";
import React from "react";
import { Banner } from "@/components";
import { getQualifications, getSubjectCourses } from "@/services";
import { SubjectsCoursesCarousel } from "@/components/degrees/SubjectsCoursesCarousel";

export default async function Subjects() {
  const [data, getQualification, initialSubjectCourses] = await Promise.all([
    getCMSPageContent("study-subjects"),
    getQualifications(),
    getSubjectCourses(),
  ]);

  const firstSubjectId = initialSubjectCourses.subjects[0]?._id || "";
  const firstSubjectCourses = firstSubjectId
    ? await getSubjectCourses(firstSubjectId)
    : { subjects: [], courses: [] };

  const initialCoursesData = firstSubjectId
    ? { [firstSubjectId]: firstSubjectCourses.courses }
    : {};
  const fallbackRightCard = {
    layoutType: 'list-items' as const,
    title: 'Built for mature students',
    description: 'Most adult learners choose by city first: travel time, timetable, childcare, work pattern and funding all matter.',
    items: [
      { title: 'Flexible study', subtitle: 'Day / evening / weekend' },
      { title: 'Funding routes', subtitle: 'SFE checks' },
      { title: 'Course choice', subtitle: 'Subject + location' }
    ]
  };
  return (
    <div className="qualification-page study-routes-index-page">
      <style dangerouslySetInnerHTML={{
        __html: `
        .study-routes-index-page .search-shell {
          display: grid !important;
        }
        .study-routes-index-page .search-shell main {
          width: auto !important;
        }
        @media(max-width: 1100px) {
          .study-routes-index-page .search-shell {
            display: block !important;
          }
          .study-routes-index-page .search-shell main {
            width: 100% !important;
          }
        }
      `}} />
      <Banner
        slug="study-subjects"
        fallbackTitle="Study Locations Across England"
        fallbackDescription="Find flexible degree opportunities in cities that work for real adult life. Start with location, choose your subject, then compare funding, timetable and course options."
        fallbackBadgeText="📍 Study Locations"
        fallbackBgImage="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2200&q=85"
        fallbackRightCard={fallbackRightCard}
      >
        <div style={{ textAlign: "left", width: "100%" }}>
          <div className="loc-actions" style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "24px" }}>
            <Link className="btn blue" href="/degrees#results">Search degrees</Link>
            <Link className="btn blue" href="/tools/eligibility-checker">Check eligibility</Link>
            <Link className="btn orange" href="/apply">Apply with YStudy</Link>
          </div>
        </div>
      </Banner>
      <SubjectsCoursesCarousel
        initialSubjects={initialSubjectCourses.subjects}
        initialCoursesData={initialCoursesData}
        initialActiveTab={firstSubjectId}
        badge={data?.section_10?.badge}
        title={data?.section_10?.title}
        description={data?.section_10?.description}
      />
      {
        data && data?.section_3 &&
        <section className="v735-section soft">
          <div className="container">
            <div className="v735-head">
              <div>
                <h2>{data?.section_3?.title}</h2>
                <p>{data?.section_3?.description}</p>
              </div>
            </div>
            <div className="v735-card-grid">
              {
                getQualification.map((items, key) => {
                  return (
                    <Link className="v735-card" href="/degrees/study-routes" key={key}>
                      <div className="v735-card-photo">
                        <img src={items?.fullImageUrl} alt={items?.title} />
                        <span className="v735-badge">{items?.badge}</span>
                      </div>
                      <div className="v735-card-body">
                        <h3>{items?.title}</h3>
                        <p>{items?.description}</p>
                        <span className="v735-link">Explore route →</span>
                      </div>
                    </Link>
                  )
                })
              }
            </div>
          </div>
        </section>
      }
      {/* FINANCE INTEGRATED SECTION 1: HUBS STRIP */}
      {data && data?.section_4 && (
        <section className="section tight ds-finance-integrated">
          <div className="container">
            <div className="finance-hub-strip" style={{ textAlign: "left", minHeight: "0 !important" }}>
              <div>
                <h2>{data?.section_4?.title}</h2>
                <p>{data?.section_4?.description}</p>
              </div>
              <div className="finance-strip-actions">
                <Link className="btn btn-orange" href="/tools/degree-match">
                  Find your best degree
                </Link>
                <Link className="btn btn-white" href="/lead/adviser-call">
                  Book Adviser
                </Link>
              </div>
            </div>
          </div>
        </section >
      )}
    </div>
  );
}
