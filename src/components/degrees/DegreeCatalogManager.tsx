"use client";

import React, { Suspense, useState, useMemo, useEffect, useRef, createContext, useContext } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CourseCard } from "@/components/degrees/CourseCard";
import { BackendCourse } from "@/types/course";
import { getAllCourses } from "@/services/course.service";
import { FilterItem } from "@/services/filters.service";

interface CompareSectionData {
  title?: string;
  description?: string;
  status?: boolean;
  compare_tags?: string[];
}

// Course relations arrive either as plain strings or as populated objects
type NamedRef =
  | string
  | {
      _id?: string;
      id?: string;
      slug?: string;
      title?: string;
      name?: string;
      label?: string;
      city?: string;
      duration?: string;
    }
  | null
  | undefined;

const refName = (ref: NamedRef, keys: Array<"title" | "name" | "label" | "city" | "duration">): string => {
  if (typeof ref === "string") return ref;
  if (!ref) return "";
  for (const key of keys) {
    if (ref[key]) return ref[key] as string;
  }
  return "";
};

const toRefList = (...values: unknown[]): NamedRef[] =>
  values.flatMap((v) => (Array.isArray(v) ? v : v ? [v] : [])) as NamedRef[];

const findFilterItem = (collection: FilterItem[], val: string): FilterItem | undefined => {
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  const lower = trimmed.toLowerCase();
  return collection.find(
    (item) =>
      item.title === trimmed ||
      item.title?.toLowerCase() === lower ||
      item.slug?.toLowerCase() === lower ||
      item._id === trimmed
  );
};

const resolveFilterTitle = (collection: FilterItem[], rawValue: string | null, fallback: string): string => {
  if (!rawValue || !rawValue.trim()) return fallback;
  return findFilterItem(collection, rawValue)?.title || rawValue.trim();
};

const refMatchesSelection = (
  refs: NamedRef[],
  selectedValue: string,
  collection: FilterItem[],
  keys: Array<"title" | "name" | "label" | "city" | "duration">
): boolean => {
  const selLower = selectedValue.toLowerCase();
  const selectedItem = findFilterItem(collection, selectedValue);
  const selectedId = selectedItem?._id;
  const selectedSlug = selectedItem?.slug?.toLowerCase();

  return refs.some((r) => {
    if (!r) return false;
    if (typeof r === "object") {
      if (selectedId && (r._id === selectedId || r.id === selectedId)) return true;
      if (selectedSlug && r.slug?.toLowerCase() === selectedSlug) return true;
    }
    const name = refName(r, keys).toLowerCase();
    if (!name) return false;
    return name.includes(selLower) || (selectedSlug ? name.includes(selectedSlug) : false);
  });
};

function CatalogUrlSync({
  subjects,
  qualifications,
  modes,
  locations,
  durations,
  fundings,
  onSync,
}: {
  subjects: FilterItem[];
  qualifications: FilterItem[];
  modes: FilterItem[];
  locations: FilterItem[];
  durations: FilterItem[];
  fundings: FilterItem[];
  onSync: (filters: {
    searchQuery: string;
    subject: string;
    qualification: string;
    mode: string;
    location: string;
    duration: string;
    funding: string;
  }) => void;
}) {
  const searchParams = useSearchParams();
  const paramsKey = searchParams?.toString() || "";
  const lastSyncedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!searchParams) return;
    if (lastSyncedKeyRef.current === null && !paramsKey) {
      lastSyncedKeyRef.current = paramsKey;
      return;
    }
    if (lastSyncedKeyRef.current === paramsKey) return;
    lastSyncedKeyRef.current = paramsKey;

    const search = searchParams.get("search") || searchParams.get("q") || "";
    onSync({
      searchQuery: search,
      subject: resolveFilterTitle(subjects, searchParams.get("subject"), "Any subject"),
      qualification: resolveFilterTitle(qualifications, searchParams.get("qualification"), "Any qualification"),
      mode: resolveFilterTitle(modes, searchParams.get("mode"), "Any mode"),
      location: resolveFilterTitle(locations, searchParams.get("location"), "Any location"),
      duration: resolveFilterTitle(durations, searchParams.get("duration"), "Any duration"),
      funding: resolveFilterTitle(fundings, searchParams.get("funding"), "Any funding"),
    });
  }, [paramsKey, searchParams, subjects, qualifications, modes, locations, durations, fundings, onSync]);

  return null;
}

interface DegreeCatalogContextType {
  viewMode: "grid" | "list";
  setViewMode: (mode: "grid" | "list") => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedSubject: string;
  setSelectedSubject: (s: string) => void;
  selectedQualification: string;
  setSelectedQualification: (q: string) => void;
  selectedMode: string;
  setSelectedMode: (m: string) => void;
  selectedLocation: string;
  setSelectedLocation: (l: string) => void;
  selectedDuration: string;
  setSelectedDuration: (d: string) => void;
  selectedFunding: string;
  setSelectedFunding: (f: string) => void;
  sortBy: "match" | "title";
  setSortBy: (s: "match" | "title") => void;
  filteredCourses: BackendCourse[];
  courseCount: number;
  subjects: FilterItem[];
  qualifications: FilterItem[];
  modes: FilterItem[];
  durations: FilterItem[];
  fundings: FilterItem[];
  locations: FilterItem[];
  section3Data?: CompareSectionData;
}

const DegreeCatalogContext = createContext<DegreeCatalogContextType | null>(null);

export function DegreeCatalogProvider({
  initialCourses,
  subjects,
  qualifications,
  modes,
  durations,
  fundings,
  locations,
  section3Data,
  children
}: {
  initialCourses: BackendCourse[];
  subjects: FilterItem[];
  qualifications: FilterItem[];
  modes: FilterItem[];
  durations: FilterItem[];
  fundings: FilterItem[];
  locations: FilterItem[];
  section3Data?: CompareSectionData;
  children: React.ReactNode;
}) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Any subject");
  const [selectedQualification, setSelectedQualification] = useState("Any qualification");
  const [selectedMode, setSelectedMode] = useState("Any mode");
  const [selectedLocation, setSelectedLocation] = useState("Any location");
  const [selectedDuration, setSelectedDuration] = useState("Any duration");
  const [selectedFunding, setSelectedFunding] = useState("Any funding");
  const [sortBy, setSortBy] = useState<"match" | "title">("match");
  const [apiCourses, setApiCourses] = useState<BackendCourse[]>(initialCourses);

  // Reset to fresh server data when the page re-renders with new initial courses
  const [prevInitialCourses, setPrevInitialCourses] = useState(initialCourses);
  if (prevInitialCourses !== initialCourses) {
    setPrevInitialCourses(initialCourses);
    setApiCourses(initialCourses);
  }

  const syncFromUrl = useMemo(
    () =>
      (filters: {
        searchQuery: string;
        subject: string;
        qualification: string;
        mode: string;
        location: string;
        duration: string;
        funding: string;
      }) => {
        setSearchQuery(filters.searchQuery);
        setSelectedSubject(filters.subject);
        setSelectedQualification(filters.qualification);
        setSelectedMode(filters.mode);
        setSelectedLocation(filters.location);
        setSelectedDuration(filters.duration);
        setSelectedFunding(filters.funding);
      },
    []
  );

  useEffect(() => {
    let isSubscribed = true;
    const fetchFilteredCourses = async () => {
      try {
        const resolveId = (collection: FilterItem[], val: string, anyText: string) =>
          val === anyText ? undefined : findFilterItem(collection, val)?._id || val;

        const results = await getAllCourses({
          subject: resolveId(subjects, selectedSubject, "Any subject"),
          qualification: resolveId(qualifications, selectedQualification, "Any qualification"),
          mode: resolveId(modes, selectedMode, "Any mode"),
          location: resolveId(locations, selectedLocation, "Any location"),
          duration: resolveId(durations, selectedDuration, "Any duration"),
          funding: resolveId(fundings, selectedFunding, "Any funding"),
          keyword_search: searchQuery
        });
        if (isSubscribed && Array.isArray(results)) {
          setApiCourses(results);
        }
      } catch (err) {
        console.error("Failed to fetch filtered courses", err);
      }
    };

    const timeoutId = setTimeout(fetchFilteredCourses, 300);
    return () => {
      isSubscribed = false;
      clearTimeout(timeoutId);
    };
  }, [
    searchQuery,
    selectedSubject,
    selectedQualification,
    selectedMode,
    selectedLocation,
    selectedDuration,
    selectedFunding,
    subjects,
    qualifications,
    modes,
    durations,
    fundings,
    locations
  ]);

  const filteredCourses = useMemo(() => {
    const getMatchScore = (course: BackendCourse, query?: string) => {
      if (course.matchScore) return course.matchScore;
      let score = 85;
      if (course._id) {
        const hash = String(course._id).split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
        score = 85 + (hash % 15);
      }
      if (query && query.trim()) {
        const q = query.toLowerCase();
        if (course.title?.toLowerCase().includes(q)) score += 5;
        if ((course.shortDescription || course.description || "").toLowerCase().includes(q)) score += 3;
      }
      return Math.min(score, 99);
    };

    return apiCourses
      .filter((course) => {
        // 1. Text Search Query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const titleMatch = course.title?.toLowerCase().includes(query);
          const descMatch = (course.shortDescription || course.description || "").toLowerCase().includes(query);
          const tagMatch = course.tags?.some((t: string) => t.toLowerCase().includes(query));
          const badgeMatch = course.badges?.some((b: string) => b.toLowerCase().includes(query));
          if (!titleMatch && !descMatch && !tagMatch && !badgeMatch) {
            return false;
          }
        }

        // 2. Subject Filter
        if (selectedSubject !== "Any subject") {
          const subjList = toRefList(course.subject, course.subjects);
          if (!refMatchesSelection(subjList, selectedSubject, subjects, ["title", "name"])) {
            return false;
          }
        }

        // 3. Qualification Filter
        if (selectedQualification !== "Any qualification") {
          const qualList = toRefList(course.qualification, course.qualifications);
          if (!refMatchesSelection(qualList, selectedQualification, qualifications, ["title", "name"])) {
            return false;
          }
        }

        // 4. Location Filter
        if (selectedLocation !== "Any location") {
          const locs = toRefList(course.location, course.locations);
          if (!refMatchesSelection(locs, selectedLocation, locations, ["name", "title", "city"])) {
            return false;
          }
        }

        // 5. Mode Filter
        if (selectedMode !== "Any mode") {
          const modeList = toRefList(course.modeType, (course as { mode?: unknown; modes?: unknown }).mode, (course as { modes?: unknown }).modes);
          if (!refMatchesSelection(modeList, selectedMode, modes, ["title", "name", "label"])) {
            return false;
          }
        }

        // 6. Duration Filter
        if (selectedDuration !== "Any duration") {
          const durList = toRefList(course.duration, course.durations);
          if (!refMatchesSelection(durList, selectedDuration, durations, ["duration", "label", "title", "name"])) {
            return false;
          }
        }

        // 7. Funding Filter
        if (selectedFunding !== "Any funding") {
          const fundList = toRefList(course.funding, course.fundings);
          if (!refMatchesSelection(fundList, selectedFunding, fundings, ["name", "title"])) {
            return false;
          }
        }

        return true;
      })
      .map((course) => ({
        ...course,
        matchScore: getMatchScore(course, searchQuery)
      }))
      .sort((a, b) => {
        if (sortBy === "title") {
          return (a.title || "").localeCompare(b.title || "");
        }
        return (b.matchScore || 0) - (a.matchScore || 0);
      });
  }, [
    apiCourses,
    searchQuery,
    selectedSubject,
    selectedQualification,
    selectedMode,
    selectedLocation,
    selectedDuration,
    selectedFunding,
    subjects,
    qualifications,
    modes,
    locations,
    durations,
    fundings,
    sortBy
  ]);

  return (
    <DegreeCatalogContext.Provider
      value={{
        viewMode,
        setViewMode,
        searchQuery,
        setSearchQuery,
        selectedSubject,
        setSelectedSubject,
        selectedQualification,
        setSelectedQualification,
        selectedMode,
        setSelectedMode,
        selectedLocation,
        setSelectedLocation,
        selectedDuration,
        setSelectedDuration,
        selectedFunding,
        setSelectedFunding,
        sortBy,
        setSortBy,
        filteredCourses,
        courseCount: filteredCourses.length,
        subjects,
        qualifications,
        modes,
        durations,
        fundings,
        locations,
        section3Data
      }}
    >
      <Suspense fallback={null}>
        <CatalogUrlSync
          subjects={subjects}
          qualifications={qualifications}
          modes={modes}
          locations={locations}
          durations={durations}
          fundings={fundings}
          onSync={syncFromUrl}
        />
      </Suspense>
      {children}
    </DegreeCatalogContext.Provider>
  );
}

export function useDegreeCatalog() {
  const ctx = useContext(DegreeCatalogContext);
  if (!ctx) throw new Error("useDegreeCatalog must be used within DegreeCatalogProvider");
  return ctx;
}

export function DegreeSearchConsole() {
  const {
    subjects,
    qualifications,
    modes,
    durations,
    fundings,
    locations,
    searchQuery,
    setSearchQuery,
    selectedSubject,
    setSelectedSubject,
    selectedQualification,
    setSelectedQualification,
    selectedMode,
    setSelectedMode,
    selectedLocation,
    setSelectedLocation,
    selectedDuration,
    setSelectedDuration,
    selectedFunding,
    setSelectedFunding
  } = useDegreeCatalog();

  return (
    <form className="dsx-console" onSubmit={(e) => e.preventDefault()} style={{ width: "100%", margin: "24px 0 0 0" }}>
      <div className="dsx-frow">
        <div className="dsx-fsel">
          <label>Subject</label>
          <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
            <option>Any subject</option>
            {subjects.map((item) => (
              <option key={item._id} value={item.title}>{item.title}</option>
            ))}
          </select>
        </div>
        <div className="dsx-fsel">
          <label>Qualification</label>
          <select value={selectedQualification} onChange={(e) => setSelectedQualification(e.target.value)}>
            <option>Any qualification</option>
            {qualifications.map((item) => (
              <option key={item._id} value={item.title}>{item.title}</option>
            ))}
          </select>
        </div>
        <div className="dsx-fsel">
          <label>Mode</label>
          <select value={selectedMode} onChange={(e) => setSelectedMode(e.target.value)}>
            <option>Any mode</option>
            {modes.map((item) => (
              <option key={item._id} value={item.title}>{item.title}</option>
            ))}
          </select>
        </div>
        <div className="dsx-fsel">
          <label>Location</label>
          <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}>
            <option>Any location</option>
            {locations.map((item) => (
              <option key={item._id} value={item.title}>{item.title}</option>
            ))}
          </select>
        </div>
        <div className="dsx-fsel">
          <label>Duration</label>
          <select value={selectedDuration} onChange={(e) => setSelectedDuration(e.target.value)}>
            <option>Any duration</option>
            {durations.map((item) => (
              <option key={item._id} value={item.title}>{item.title}</option>
            ))}
          </select>
        </div>
        <div className="dsx-fsel">
          <label>Funding</label>
          <select value={selectedFunding} onChange={(e) => setSelectedFunding(e.target.value)}>
            <option>Any funding</option>
            {fundings.map((item) => (
              <option key={item._id} value={item.title}>{item.title}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="dsx-srow">
        <span className="dsx-iwrap">
          <svg className="dsx-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2.6" />
            <line x1="15.6" y1="15.6" x2="21" y2="21" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
          <input
            aria-label="Search degrees"
            placeholder="Type subject, career or keyword…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </span>
        <a className="dsx-search" href="#results">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: "19px", height: "19px", marginRight: "9px" }}>
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2.8" />
            <line x1="15.6" y1="15.6" x2="21" y2="21" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          Search
        </a>
      </div>
    </form>
  );
}

export function DegreeResultsView() {
  const {
    viewMode,
    setViewMode,
    sortBy,
    setSortBy,
    filteredCourses,
    courseCount,
    section3Data,
    searchQuery,
    selectedSubject,
    selectedQualification,
    selectedMode,
    selectedLocation,
    selectedDuration,
    selectedFunding
  } = useDegreeCatalog();

  // "View all" is tied to the filter set it was clicked for, so changing any
  // search term or filter collapses back to the top 4 without an effect.
  const filterKey = JSON.stringify([
    searchQuery,
    selectedSubject,
    selectedQualification,
    selectedMode,
    selectedLocation,
    selectedDuration,
    selectedFunding
  ]);
  const [showAllKey, setShowAllKey] = useState<string | null>(null);
  const showAll = showAllKey === filterKey;

  const coursesToDisplay = showAll ? filteredCourses : filteredCourses.slice(0, 4);

  return (
    <>
      {/* FILTER RESULT COUNTS BAR WITH INTERACTIVE DSX-VIEW */}
      <div className="dsx-bar" id="results">
        <div className="dsx-in2">
          <span className="dsx-count">Showing <em>{courseCount}</em> courses</span>
          <div className="dsx-sp"></div>
          <div
            className="dsx-sort"
            onClick={() => setSortBy(sortBy === "match" ? "title" : "match")}
            role="button"
            tabIndex={0}
            style={{ cursor: "pointer" }}
          >
            <span>Sort:</span> {sortBy === "match" ? "Best match ▾" : "Title A-Z ▾"}
          </div>
          <div className="dsx-view">
            <button
              type="button"
              className={viewMode === "grid" ? "on" : ""}
              onClick={() => setViewMode("grid")}
            >
              ▦ Grid
            </button>
            <button
              type="button"
              className={viewMode === "list" ? "on" : ""}
              onClick={() => setViewMode("list")}
            >
              ☰ List
            </button>
          </div>
        </div>
      </div>

      {/* RESULT CARDS CONTAINER */}
      <section className="sec white results-section-compact" id="results">
        <div className="wrap">
          <div className="search-shell degree-results-main">
            <main style={{ float: "none", width: "100%", padding: 0 }}>
              {viewMode === "grid" ? (
                <div className="search-card-grid course-carousel" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "18px" }}>
                  {coursesToDisplay.map((c, idx) => (
                    <CourseCard key={c._id || idx} course={c} variant="grid" />
                  ))}
                </div>
              ) : (
                <div className="search-card-list">
                  {coursesToDisplay.map((c, idx) => (
                    <CourseCard key={c._id || idx} course={c} variant="list" />
                  ))}
                </div>
              )}

              {filteredCourses.length === 0 && (
                <div style={{ textAlign: "center", padding: "48px 20px", color: "#46566f" }}>
                  <h3>No courses found</h3>
                  <p>Try clearing filters or adjusting your search term.</p>
                </div>
              )}

              {filteredCourses.length > 4 && !showAll ? (
                <div className="dsx-viewall">
                  <button
                    className="btn btn-blue"
                    onClick={() => setShowAllKey(filterKey)}
                    type="button"
                    style={{ border: "none", cursor: "pointer" }}
                  >
                    View all {courseCount} courses →
                  </button>
                  <span>Showing top 4 matches</span>
                </div>
              ) : filteredCourses.length > 0 ? (
                <div className="dsx-viewall">
                  <span>Showing all matches</span>
                </div>
              ) : null}

              {/* SHORTLIST COMPARE BAR */}
              {section3Data?.status !== false && (
                <div className="compare-bar" style={{ marginTop: "34px" }}>
                  <div>
                    <h3>{section3Data?.title || "Ready to shortlist?"}</h3>
                    <p>{section3Data?.description || "Save the strongest degree routes, then ask an adviser to check funding, entry route and interview fit before you apply."}</p>
                    <div className="compare-tags">
                      {(section3Data?.compare_tags || ["Business Management", "Computing & Cybersecurity"]).map((tag: string, idx: number) => (
                        <span key={idx}>{tag}</span>
                      ))}
                    </div>
                  </div>
                  <Link className="btn btn-orange" href="/tools/degree-match">Run Degree Match Finder →</Link>
                </div>
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
}
