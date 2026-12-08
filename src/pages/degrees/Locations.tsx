/* eslint-disable @typescript-eslint/no-explicit-any */
import { getCMSPageContent } from "@/services/cms.service";
import { getStudentStoriesList } from "@/services/student-story.service";
import { Banner } from "@/components/ui/Banner";
import LocationsBody from "@/components/locations/LocationsBody";

export default async function Locations() {
  const [data, studentStories] = await Promise.all([
    getCMSPageContent("study-locations"),
    getStudentStoriesList().catch(() => null),
  ]);

  // Define the fallback right card matching the old loc-glass sidebar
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
    <main className="locations-page">
      {/* HERO SECTION DYNAMIZED WITH BANNER MODULE */}
      <Banner
        slug="study-locations"
        fallbackTitle="Find a degree that fits where you live."
        fallbackDescription="Explore study locations, discover relevant courses and consider how attendance and travel fit around your life."
        fallbackBadgeText="Study locations · YStudy sdf"
        fallbackBgImage="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2200&q=85"
        fallbackRightCard={fallbackRightCard}
      >
        <div className="btnrow">
          <a className="sbtn white" href="#explore-cities">Explore locations ↓</a>
          <a className="sbtn ghost" href="#courses">Find courses</a>
        </div>
      </Banner>

      <LocationsBody data={data} initialStories={studentStories} />
    </main>
  );
}
