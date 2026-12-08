import { getCMSPageContent } from "@/services/cms.service";
import "@/app/degrees/v735.css";
import "@/app/degrees/locations/locations.css";
import Link from "next/link";
import React from "react";
import {
  ComparisonTable,
  FooterCta,
  PromoBand,
  FinanceHubStrip,
  FinanceWarningBanner,
  WhatSubject
} from "@/components/sections";
import LocationStories from "@/components/locations/LocationStories";
import { getStudentStoriesList } from "@/services/student-story.service";
import { Banner } from "@/components";
import SubjectsCoursesCarousel from "@/components/degrees/SubjectsCoursesCarousel";
import { getRouteCourses } from "@/services";

export default async function StudyRoutes() {
  const [data, stories, initialRouteCourses] = await Promise.all([
    getCMSPageContent("study-routes"),
    getStudentStoriesList().catch(() => null),
    getRouteCourses(),
  ]);
  const firstRouteId = initialRouteCourses.routes[0]?._id || "";
  const firstRouteCourses = firstRouteId
    ? await getRouteCourses(firstRouteId)
    : { routes: [], courses: [] };

  const initialCoursesData = firstRouteId
    ? { [firstRouteId]: firstRouteCourses.courses }
    : {};

  const s2 = data?.section_2 ?? data?.secion_2;
  const s7 = data?.section_3 ?? data?.secion_3;
  const s8 = data?.section_4 ?? data?.secion_4;
  const s9 = data?.section_5 ?? data?.secion_5;
  const s10 = data?.section_6 ?? data?.secion_6;
  const s11 = data?.section_7 ?? data?.secion_7;
  const s12 = data?.section_8 ?? data?.secion_8;
  const s13 = data?.section_9 ?? data?.secion_9;
  const s14 = data?.section_10 ?? data?.secion_10;
  const s15 = data?.section_11 ?? data?.secion_11;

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
        .study-routes-index-page .finance-hub-strip {
          min-height: 0 !important;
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
      {/* PAGE NAVIGATION HEADER */}
      <Banner
        slug="study-routes"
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

      {/* SEARCH SHELL: ADVANCED FILTERS & RESULTS */}
      <SubjectsCoursesCarousel
        mode="route"
        initialTabs={initialRouteCourses.routes}
        initialCoursesData={initialCoursesData}
        initialActiveTab={firstRouteId}
        badge={s2?.badge}
        title={s2?.title}
        description={s2?.description}
      />

      {/* RECOMMENDED ROUTES SECTION (COMP-TABLE) */}
      {s7 !== undefined && s7?.status !== false && (
        <section className="section">
          <div className="container">
            <div className="title-row">
              <div style={{ textAlign: "left" }}>
                <span className="kicker">{s7?.badge || "Recommended routes"}</span>
                <h2>{s7?.title || "Clear course signals."}</h2>
              </div>
              <p style={{ textAlign: "left" }}>
                {s7?.description || "Use these signals to shortlist a realistic degree route, then ask an adviser to check funding and entry fit."}
              </p>
            </div>
            <ComparisonTable
              className="comp-table"
              headers={[
                s7?.headers?.degree_header || "Degree route",
                s7?.headers?.best_header || "Best for",
                s7?.headers?.funding_header || "Funding",
                s7?.headers?.flexible_header || "Flexible study",
                s7?.headers?.salary_header || "Salary potential",
                s7?.headers?.verdict_header || "Verdict"
              ]}
              rows={s7?.rows || []}
            />
          </div>
        </section>
      )}

      {/* TOP FLEXIBLE DEGREES RANKING LIST */}
      {s8 !== undefined && s8?.status !== false && (
        <section className="section">
          <div className="container">
            <div className="title-row">
              <div style={{ textAlign: "left" }}>
                <span className="kicker">{s8?.badge || "Ranking"}</span>
                <h2>{s8?.title || "Top flexible degrees."}</h2>
              </div>
              <p style={{ textAlign: "left" }}>
                {s8?.description || "Ranking components help users quickly understand the best route."}
              </p>
            </div>
            <div className="rank-list">
              {(s8?.cards || []).map((card: any, idx: number) => (
                <div className="rank-row" key={idx}>
                  <div className="rank-num">{card.position_number}</div>
                  <div style={{ textAlign: "left" }}>
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>
                  </div>
                  <div className="rank-score">{card.top_number}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SUBJECTS SECTION */}
      {s9 !== undefined && s9?.status !== false && (
        <WhatSubject data={s9} />
      )}

      {/* PROMO BAND SECTION */}
      {s10 && s10.status !== false && (
        <PromoBand
          badge={s10?.badge}
          title={s10?.title}
          description={s10?.description}
          fullImageUrl={s10?.fullImageUrl}
          status={s10?.status}
        />
      )}
      {/* TRUST & TESTIMONIALS SECTION */}

      {s11 !== undefined && s11.status !== false && (
        <LocationStories data={s11} stories={stories || []} />
      )}

      {/* FINANCE INTEGRATED SECTION 1: HUBS STRIP */}
      {s12 && s12.status !== false && (
        <FinanceHubStrip badge={s12?.badge} title={s12?.title} description={s12?.description} status={s12?.status} />
      )}

      {/* FINANCE INTEGRATED SECTION 2: WARNING BANNER */}
      {s13 && s13.status !== false && (
        <FinanceWarningBanner badge={s13?.badge} title={s13?.title} description={s13?.description} status={s13?.status} />
      )}

      {/* FINANCE INTEGRATED SECTION 3: COMPARISON TABLE */}
      {s14 !== undefined && s14?.status !== false && (
        <section className="section white ds-finance-integrated">
          <div className="container">
            <div className="title-row">
              <div style={{ textAlign: "left" }}>
                <span className="kicker">{s14?.badge || "Comparison table"}</span>
                <h2>{s14?.title || "Check funding routes."}</h2>
              </div>
              <p style={{ textAlign: "left" }}>
                {s14?.description || "Clear decision signals for course shortlist, university comparison and funding guide pages."}
              </p>
            </div>
            <ComparisonTable
              className="finance-comparison-table"
              headers={[
                s14?.headers?.route_header || "Route",
                s14?.headers?.funding_header || "Funding type",
                s14?.headers?.maintenance_header || "Maintenance Loan",
                s14?.headers?.best_header || "Best for",
                s14?.headers?.verdict_header || "Verdict"
              ]}
              rows={s14?.rows || []}
            />
          </div>
        </section>
      )}

      {/* FOOTER CTA */}
      {s15 && s15.status !== false && (
        <FooterCta badge={s15?.badge} title={s15?.title} description={s15?.description} status={s15?.status} />
      )}
    </div>
  );
}
