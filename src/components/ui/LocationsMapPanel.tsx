"use client";

import React, { useState } from "react";
import Image from "next/image";
import ukLocationsMap from "../../../public/assets/uk-locations-map-realistic.png";
import "./LocationsBanner.css";

interface CityInfo {
  name: "Manchester" | "Leeds" | "Birmingham" | "London";
  pinClass: string;
  description: string;
  href: string;
}

const UK_CITIES: CityInfo[] = [
  {
    name: "Manchester",
    pinClass: "ys227-pin-manchester",
    description: "Weekend and blended routes for career-focused adult learners in Greater Manchester.",
    href: "#explore-cities",
  },
  {
    name: "Leeds",
    pinClass: "ys227-pin-leeds",
    description: "Business, finance and digital study options in a growing Northern hub.",
    href: "#explore-cities",
  },
  {
    name: "Birmingham",
    pinClass: "ys227-pin-birmingham",
    description: "Explore study options and courses in this city.",
    href: "#explore-cities",
  },
  {
    name: "London",
    pinClass: "ys227-pin-london",
    description: "Widest course choice with flexible daytime, evening and foundation year routes.",
    href: "#explore-cities",
  },
];

export function LocationsMapPanel() {
  const [selectedCityName, setSelectedCityName] = useState<CityInfo["name"]>("Birmingham");

  const selectedCity =
    UK_CITIES.find((city) => city.name === selectedCityName) || UK_CITIES[2];

  return (
    <aside aria-label="UK study locations interactive map" className="ys227-map-panel">
      <div className="ys227-map-top">
        <strong>EXPLORE THE UK</strong>
        <span>Select a location</span>
      </div>
      <div aria-label="Illustrative UK map with selectable city locations" className="ys227-map-art">
        <Image
          alt="Geographically detailed illustration of the United Kingdom and Northern Ireland, with location markers"
          src={ukLocationsMap}
          sizes="(max-width: 760px) 92vw, 330px"
          preload
          loading="eager"
          fetchPriority="high"
        />
        {UK_CITIES.map((city) => (
          <button
            key={city.name}
            aria-label={`Select ${city.name}`}
            aria-pressed={selectedCity.name === city.name}
            className={`ys227-pin ${city.pinClass}${selectedCity.name === city.name ? " active" : ""}`}
            data-city={city.name}
            type="button"
            onClick={() => setSelectedCityName(city.name)}
          />
        ))}
      </div>
      <div className="ys227-selected">
        <div>
          <span>SELECTED LOCATION</span>
          <h2 id="ys227-city">{selectedCity.name}</h2>
          <p id="ys227-city-text">{selectedCity.description}</p>
        </div>
        <a href={selectedCity.href} id="ys227-city-link">
          View locations →
        </a>
      </div>
      <p className="ys227-disclaimer">
        Illustrative map · City markers are not confirmed campus addresses.
      </p>
    </aside>
  );
}

export default LocationsMapPanel;
