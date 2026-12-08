"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { FilterItem } from "@/services/filters.service";

interface HomeSearchFormProps {
  subjects: FilterItem[];
  qualifications: FilterItem[];
  modes: FilterItem[];
  locations: FilterItem[];
  durations: FilterItem[];
  fundings: FilterItem[];
}

export default function HomeSearchForm({
  subjects,
  qualifications,
  modes,
  locations,
  durations,
  fundings,
}: HomeSearchFormProps) {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [qualification, setQualification] = useState("");
  const [mode, setMode] = useState("");
  const [location, setLocation] = useState("");
  const [duration, setDuration] = useState("");
  const [funding, setFunding] = useState("");
  const [keyword, setKeyword] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (subject) params.set("subject", subject);
    if (qualification) params.set("qualification", qualification);
    if (mode) params.set("mode", mode);
    if (location) params.set("location", location);
    if (duration) params.set("duration", duration);
    if (funding) params.set("funding", funding);
    const trimmedKeyword = keyword.trim();
    if (trimmedKeyword) params.set("q", trimmedKeyword);

    const queryString = params.toString();
    router.push(queryString ? `/degrees?${queryString}` : "/degrees");
  };

  return (
    <form action="/degrees" id="ys130-home-form" method="get" onSubmit={handleSubmit}>
      <div className="ys130-filters">
        <div className="ys130-filter">
          <label htmlFor="ys130-subject">Subject</label>
          <select
            id="ys130-subject"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            <option value="">Any subject</option>
            {subjects.map((sub) => (
              <option key={sub._id || sub.title} value={sub.title}>
                {sub.title}
              </option>
            ))}
          </select>
        </div>
        <div className="ys130-filter">
          <label htmlFor="ys130-qualification">Qualification</label>
          <select
            id="ys130-qualification"
            name="qualification"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
          >
            <option value="">Any qualification</option>
            {qualifications.map((qual) => (
              <option key={qual._id || qual.title} value={qual.title}>
                {qual.title}
              </option>
            ))}
          </select>
        </div>
        <div className="ys130-filter">
          <label htmlFor="ys130-mode">Mode</label>
          <select
            id="ys130-mode"
            name="mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="">Any mode</option>
            {modes.map((m) => (
              <option key={m._id || m.title} value={m.title}>
                {m.title}
              </option>
            ))}
          </select>
        </div>
        <div className="ys130-filter">
          <label htmlFor="ys130-location">Location</label>
          <select
            id="ys130-location"
            name="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            <option value="">Any location</option>
            {locations.map((loc) => (
              <option key={loc._id || loc.title} value={loc.title}>
                {loc.title}
              </option>
            ))}
          </select>
        </div>
        <div className="ys130-filter">
          <label htmlFor="ys130-duration">Duration</label>
          <select
            id="ys130-duration"
            name="duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option value="">Any duration</option>
            {durations.map((dur) => (
              <option key={dur._id || dur.title} value={dur.title}>
                {dur.title}
              </option>
            ))}
          </select>
        </div>
        <div className="ys130-filter">
          <label htmlFor="ys130-funding">Funding</label>
          <select
            id="ys130-funding"
            name="funding"
            value={funding}
            onChange={(e) => setFunding(e.target.value)}
          >
            <option value="">Any funding</option>
            {fundings.map((fund) => (
              <option key={fund._id || fund.title} value={fund.title}>
                {fund.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="ys130-searchrow">
        <div className="ys130-searchinput">
          <svg
            aria-hidden="true"
            fill="none"
            height="22"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="22"
          >
            <circle cx="11" cy="11" r="7"></circle>
            <path d="m16 16 5 5"></path>
          </svg>
          <input
            aria-label="Search keyword"
            id="ys130-home-q"
            name="q"
            placeholder="Type subject, career or keyword…"
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <button className="ys130-submit" type="submit">
          ⌕ &nbsp; Search
        </button>
      </div>
    </form>
  );
}
