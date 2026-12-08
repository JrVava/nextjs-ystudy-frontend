"use client";

/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/preserve-manual-memoization, react-hooks/set-state-in-effect */
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { LocationResultsCarousel } from "@/components/locations/LocationResultsCarousel";
import { LocationStories } from "@/components/locations/LocationStories";
import { getAllCourses } from "@/services/course.service";
import { getSubjects } from "@/services/filters.service";
import { getStudentStoriesList, type StudentStoryItem } from "@/services/student-story.service";
import { getFrontendLocations, type LocationItem } from "@/services/location.service";
import { BackendCourse } from "@/types/course";

interface LocationsBodyProps {
  data: any;
  initialStories?: StudentStoryItem[] | null;
}

export default function LocationsBody({ data, initialStories }: LocationsBodyProps) {
  const [activeTab, setActiveTab] = useState<string>("london");
  const [apiCourses, setApiCourses] = useState<BackendCourse[]>([]);
  const [dynamicSubjects, setDynamicSubjects] = useState<any[]>([]);
  const [stories, setStories] = useState<StudentStoryItem[]>(initialStories || []);
  const [dbLocations, setDbLocations] = useState<LocationItem[]>([]);

  useEffect(() => {
    async function fetchLocations() {
      try {
        const locs = await getFrontendLocations();
        if (locs && locs.length > 0) {
          setDbLocations(locs);
        }
      } catch (error) {
        console.error("Error loading locations:", error);
      }
    }
    fetchLocations();
  }, []);

  useEffect(() => {
    if (!initialStories || initialStories.length === 0) {
      async function fetchStories() {
        try {
          const res = await getStudentStoriesList();
          if (res && res.length > 0) {
            setStories(res);
          }
        } catch (error) {
          console.error("Error loading student stories:", error);
        }
      }
      fetchStories();
    }
  }, [initialStories]);

  useEffect(() => {
    async function fetchCourses() {
      const courses = await getAllCourses();
      setApiCourses(courses);
    }
    fetchCourses();
  }, []);

  useEffect(() => {
    async function fetchSubjects() {
      try {
        const subjects = await getSubjects();
        if (subjects && subjects.length > 0) {
          setDynamicSubjects(subjects);
        }
      } catch (error) {
        console.error("Error loading subjects:", error);
      }
    }
    fetchSubjects();
  }, []);

  // Extract unique locations from apiCourses
  const extractedLocations = React.useMemo(() => {
    const map = new Map<string, any>();
    apiCourses.forEach((course) => {
      if (Array.isArray(course.locations)) {
        course.locations.forEach((loc: any) => {
          if (loc && (loc.slug || loc._id)) {
            const key = (loc.slug || loc._id).toString().toLowerCase();
            if (!map.has(key)) {
              map.set(key, loc);
            }
          }
        });
      }
    });
    return Array.from(map.values());
  }, [apiCourses]);

  const cities = React.useMemo(() => {
    // If the CMS data has cities, use them
    if (data?.cities && data.cities.length > 0) {
      return data.cities;
    }

    // Default hardcoded fallbacks
    const defaultCities = [
      {
        id: "london",
        name: "London",
        floatDescription: "Largest choice · flexible routes · foundation year options",
        gridDescription: "Broad course choice, strong transport links and popular flexible study options.",
        carouselDescription: "Popular routes for mature students who can travel into London for flexible or blended study.",
        badges: ["20+ courses", "Foundation routes", "Funding available"],
        image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80",
        gridImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1100&q=82",
        buttonText: "Explore London courses"
      },
      {
        id: "birmingham",
        name: "Birmingham",
        floatDescription: "Central location · mature student friendly · practical courses",
        gridDescription: "A practical Midlands hub for adult learners looking for flexible degree routes.",
        carouselDescription: "Central England options for adults balancing work, family and study.",
        badges: ["15+ courses", "Evening/weekend", "Central England"],
        image: "https://images.unsplash.com/photo-1543946207-39bd91e70ca7?auto=format&fit=crop&w=900&q=80",
        gridImage: "https://images.unsplash.com/photo-1543946207-39bd91e70ca7?auto=format&fit=crop&w=1100&q=82",
        buttonText: "Explore Birmingham courses"
      },
      {
        id: "manchester",
        name: "Manchester",
        floatDescription: "Weekend & blended routes · career-focused subjects",
        gridDescription: "Popular with working adults interested in business, health and technology routes.",
        carouselDescription: "Career-focused routes for working adults in business, care, computing and technology.",
        badges: ["12+ courses", "Blended options", "Career-focused"],
        image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80",
        gridImage: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1100&q=82",
        buttonText: "Explore Manchester courses"
      },
      {
        id: "leeds",
        name: "Leeds",
        floatDescription: "Growing city · business and career routes · lower living costs",
        gridDescription: "A strong Northern city for business, finance, digital and career-focused study routes.",
        carouselDescription: "A growing Northern option for business, finance, digital and career-focused study planning.",
        badges: ["Growing hub", "Business routes", "Funding available"],
        image: "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=900&q=80",
        gridImage: "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=1100&q=82",
        buttonText: "Explore Leeds courses"
      }
    ];

    if (dbLocations.length > 0) {
      return dbLocations.map((loc) => {
        const nameVal = loc.title || "";
        const idVal = loc.slug || loc._id?.toString() || nameVal.toLowerCase();
        const fallbackCity = defaultCities.find((c: any) => c.id === idVal || c.id === nameVal.toLowerCase());
        return {
          id: idVal,
          _id: loc._id,
          slug: loc.slug,
          name: nameVal,
          floatDescription: loc.short_description || fallbackCity?.floatDescription || "Flexible routes · mature student friendly",
          gridDescription: loc.long_description || fallbackCity?.gridDescription || `Explore flexible course opportunities in ${nameVal}.`,
          carouselDescription: loc.long_description || loc.short_description || fallbackCity?.carouselDescription || `Popular routes for mature students in ${nameVal}.`,
          badges: loc.tags && loc.tags.length > 0 ? loc.tags : (fallbackCity?.badges || ["Foundation routes", "Funding available"]),
          image: loc.fullImageUrl || loc.image || fallbackCity?.image || "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80",
          gridImage: loc.fullImageUrl || loc.image || fallbackCity?.gridImage || "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1100&q=82",
          buttonText: fallbackCity?.buttonText || `Explore ${nameVal} courses`
        };
      });
    }

    if (extractedLocations.length > 0) {
      return extractedLocations.map((loc: any) => {
        const nameVal = loc.title || loc.name || "";
        const idVal = loc.slug || loc._id?.toString() || nameVal.toLowerCase();
        const fallbackCity = defaultCities.find((c: any) => c.id === idVal || c.id === nameVal.toLowerCase());
        return {
          id: idVal,
          _id: loc._id,
          slug: loc.slug,
          name: nameVal,
          floatDescription: loc.short_description || fallbackCity?.floatDescription || "Flexible routes · mature student friendly",
          gridDescription: loc.long_description || loc.description || fallbackCity?.gridDescription || `Explore flexible course opportunities in ${nameVal}.`,
          carouselDescription: loc.description || loc.long_description || fallbackCity?.carouselDescription || `Popular routes for mature students in ${nameVal}.`,
          badges: loc.tags && loc.tags.length > 0 ? loc.tags : (fallbackCity?.badges || ["Foundation routes", "Funding available"]),
          image: loc.fullImageUrl || loc.image || fallbackCity?.image || "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80",
          gridImage: loc.fullImageUrl || loc.image || fallbackCity?.gridImage || "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1100&q=82",
          buttonText: fallbackCity?.buttonText || `Explore ${nameVal} courses`
        };
      });
    }

    return defaultCities;
  }, [dbLocations, extractedLocations, data]);

  useEffect(() => {
    if (cities && cities.length > 0 && !cities.some((c: any) => c.id === activeTab)) {
      setActiveTab(cities[0].id);
    }
  }, [cities, activeTab]);

  // Group dynamic API courses by city location
  const formattedCoursesData: Record<string, BackendCourse[]> = { ...(data?.courses_data || {}) };

  if (apiCourses && apiCourses.length > 0) {
    cities.forEach((city: any) => {
      const cityId = city.id;
      const matching = apiCourses.filter((c) => {
        if (!c.locations || c.locations.length === 0) return true; // Default show if unconstrained
        return c.locations.some((loc: any) => {
          const locName = typeof loc === "string" ? loc.toLowerCase() : (loc.name || loc.city || "").toLowerCase();
          return locName.includes(cityId) || locName.includes(city.name.toLowerCase());
        });
      });
      if (matching.length > 0) {
        formattedCoursesData[cityId] = matching;
      }
    });
  }
  console.log("data?.section_3", dynamicSubjects)
  const subjectsToRender = data?.section_3?.subjects || (dynamicSubjects.length > 0 ? dynamicSubjects : [
    { title: "Business", description: "Management, marketing, leadership", image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=700&q=80" },
    { title: "Health & Care", description: "Care, wellbeing, leadership", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=700&q=80" },
    { title: "Construction", description: "Site, project and built environment", image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=700&q=80" },
    { title: "Computing & Data", description: "Data, AI, cyber, digital", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=700&q=80" },
    { title: "Accounting", description: "Finance and business decisions", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=700&q=80" },
    { title: "Law", description: "Legal, compliance and business", image: "https://images.unsplash.com/photo-1589391886645-d51941baf7fb?auto=format&fit=crop&w=700&q=80" }
  ]);

  return (
    <div className="ys47-locations">
      {/* CITIES EXPANSION CARDS */}
      {data?.section_2 !== undefined && data?.section_2?.status !== false && (
        <section className="ys47-section ys47-cream" id="explore-cities">
          <div className="sbj">
            <div className="sbj-head ys48-editorial-head">
              <span className="kicker">{data?.section_2?.badge}</span>
              <h2>{data?.section_2?.title}</h2>
              <p>{data?.section_2?.description}</p>
            </div>
            <div className="ys21-business-course-grid loc46-city-grid">
              {cities.map((city: any) => (
                <article className="ys21-course-card loc-city-card ys48-city-card" key={city.id}>
                  <div className="ys21-course-photo">
                    <img loading="lazy" src={city.gridImage || city.image} alt={city.name} />
                  </div>
                  <div className="ys21-course-content">
                    <h3>{city.name}</h3>
                    <p>{city.gridDescription}</p>
                    <div className="ys21-actions"><button aria-label={`Explore course examples for ${city.name}`}
                      className="ys21-blue loc-city-button" data-city-select={city.name} type="button">Explore courses
                      →</button></div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      {/* CHOOSE SUBJECT ENTRY POINTS */}
      {
        data?.section_3 !== undefined && data?.section_3?.status !== false && (
          <div className="ys47-blue">
            <div className="loc-head sbj">
              <div>
                <span className="eyebrow-new">{data?.section_3?.badge || "Choose subject"}</span>
                <h2>{data?.section_3?.title || "Then choose the subject that fits your future."}</h2>
              </div>
              <p>{data?.section_3?.description || "Use these subject groups as simple entry points into course results. No extra submenu, no duplicated pathways — just city, subject and relevant courses."}</p>
            </div>
            <div className="ys21-business-course-grid loc46-course-grid sbj" id="yl-course-grid">
              {subjectsToRender.map((s: any, idx: number) => (
                <article className="ys21-course-card yl-course ys48-large-course" key={idx} data-name={s.title}
                  data-subject={s.title}>
                  <div className="ys21-course-photo ys38-course-image">
                    <img alt={s.title} loading="lazy" src={s.fullImageUrl || s.image} />
                    <span className="ys38-award-badge">BA (Hons)</span>
                    <span className="ys21-category">Business</span>
                  </div>
                  <div className="ys21-course-content">
                    <h3>{s.title}</h3>
                    <p>{s.description}</p>
                    <div className="ys21-tags">
                      {s?.tags?.map((items: string, itemKey: number) => (
                        <span key={itemKey}>{items}</span>
                      ))}
                    </div>
                    <div className="ys49-career-info">
                      <div className="ys49-career-title">Potential career paths</div>
                      <p className="ys49-jobs">Business analyst · Project coordinator · Operations manager</p>
                      <div className="ys49-salary">
                        <span>Indicative UK annual salary range</span>
                        <strong>{s?.salary}</strong>
                      </div>
                    </div>
                    <div className="ys21-actions">
                      <Link
                        className="ys21-blue"
                        href={s?.slug ? `/degrees/course/${s.slug}` : "/degrees"}
                      >
                        View course →
                      </Link>
                      <Link className="ys21-orange" href="/apply">Ask to apply</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )
      }

      {/* RESULTS TABS & CAROUSEL */}
      {
        data?.section_4 !== undefined && data?.section_4?.status !== false && (
          <section className="loc-section" id="courses">
            <div className="wrap">
              <div className="loc-head">
                <div>
                  <span className="eyebrow">{data?.section_4?.badge || "Course results"}</span>
                  <h2>{data?.section_4?.title || "Available courses by location."}</h2>
                </div>
                <p>{data?.section_4?.description || "Use these as quick entry points into the full Search Degrees page. Each card uses the same course-card logic: photo, location, timetable, funding, value and clear action buttons."}</p>
              </div>

              <LocationResultsCarousel
                cities={cities}
                coursesData={formattedCoursesData}
                activeTab={activeTab}
                onTabChange={setActiveTab}
              />
            </div>
          </section>
        )
      }

      {/* QUICK LOCATION COMPARISON MATRIX */}
      {
        data?.section_5 !== undefined && data?.section_5?.status !== false && (
          <section className="loc-section soft" id="compare-locations">
            <div className="wrap">
              <div className="loc-head">
                <div>
                  <span className="eyebrow">{data?.section_5?.badge || "Compare"}</span>
                  <h2>{data?.section_5?.title || "Compare locations quickly."}</h2>
                </div>
                <p>{data?.section_5?.description || "One clean comparison only — no repeated city content. This helps students decide where to focus before speaking to an adviser."}</p>
              </div>
              <div className="compare-wrap">
                <table>
                  <thead>
                    <tr>
                      {(data?.section_5?.comparison_table?.headers || ["Location", "Popular subjects", "Foundation routes", "Evening / weekend", "Best for"]).map((h: string, idx: number) => (
                        <th key={idx}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.section_5?.comparison_table?.rows || [
                      { location: "London", subjects: "Business, Health, Data, Construction", foundation: "Yes", weekend: "Yes", best: "Largest course choice" },
                      { location: "Birmingham", subjects: "Business, Health, Construction", foundation: "Yes", weekend: "Yes", best: "Central England learners" },
                      { location: "Manchester", subjects: "Business, Health, Data", foundation: "Yes", weekend: "Yes", best: "Northern working adults" },
                      { location: "Leeds", subjects: "Business, Finance, Digital", foundation: "Yes", weekend: "Check route", best: "Business and finance-focused learners" }
                    ]).map((row: any, idx: number) => {
                      const renderCell = (val: string, k: string) => {
                        if (val === "Yes" || val?.startsWith("✓")) {
                          return <td key={k} className="yes">{val}</td>;
                        }
                        return <td key={k}>{val}</td>;
                      };
                      const cells = [];
                      if (row.location !== undefined) {
                        cells.push(<td key="loc">{row.location}</td>);
                        cells.push(<td key="sub">{row.subjects}</td>);
                        cells.push(renderCell(row.foundation, "found"));
                        cells.push(renderCell(row.weekend, "week"));
                        cells.push(<td key="best">{row.best}</td>);
                      } else {
                        cells.push(<td key="matter">{row.matter}</td>);
                        cells.push(renderCell(row.london, "lon"));
                        cells.push(renderCell(row.birmingham, "bir"));
                        cells.push(renderCell(row.manchester, "man"));
                        cells.push(renderCell(row.leeds, "lee"));
                      }
                      return (
                        <tr key={idx}>
                          {cells}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )
      }

      {/* SFE ENTITLEMENT DETAILS BAND */}
      {
        data?.section_6 !== undefined && data?.section_6?.status !== false && (
          <section className="loc-section" id="funding">
            <div className="wrap">
              <div className="funding-band" style={{ textAlign: "left" }}>
                <div>
                  <h2>{data?.section_6?.title || "Funding may be available wherever you study."}</h2>
                  <p>{data?.section_6?.description || "Eligible students may be able to access Tuition Fee Loan and Maintenance Loan support. YStudy can help you check your route before you apply."}</p>
                  <div className="loc-actions">
                    <Link className="loc-btn orange" href="/tools/eligibility-checker">
                      Check eligibility
                    </Link>
                    <Link className="loc-btn white" href="/funding">
                      Funding guide
                    </Link>
                  </div>
                </div>
                <div className="funding-cards">
                  {(data?.section_6?.card || [
                    { title: "Tuition Fee Loan", cost: "£9,790" },
                    { title: "Maintenance Loan", cost: "Up to £14,135" }
                  ]).map((c: any, idx: number) => (
                    <div className="fund-card" key={idx}>
                      <small>{c.title}</small>
                      <b>{c.cost}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )
      }

      {/* STUDENT STORIES */}
      {
        data?.section_7 !== undefined && data?.section_7?.status !== false && (
          <LocationStories data={data?.section_7} stories={stories} />
        )
      }

      {/* FINAL CALL TO ACTION */}
      {
        data?.section_8 !== undefined && data?.section_8?.status !== false && (
          <section className="loc-section">
            <div className="wrap">
              <div className="final-cta" style={{ textAlign: "left" }}>
                <div>
                  <h2>{data?.section_8?.title || "Ready to choose your location?"}</h2>
                  <p>{data?.section_8?.description || "Search degrees, check funding and apply with free YStudy guidance."}</p>
                </div>
                <div className="final-actions">
                  <Link className="loc-btn blue" href="/degrees#results">
                    Search degrees
                  </Link>
                  <Link className="loc-btn orange" href="/apply">
                    Apply with YStudy
                  </Link>
                  <Link className="loc-btn navy" href="/lead/adviser-call">
                    Book adviser
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )
      }
    </div >
  );
}
