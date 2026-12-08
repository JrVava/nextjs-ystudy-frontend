import api from "@/lib/api";
import { decrypt, encrypt } from "@/lib/crypto";
import { BackendCourse } from "@/types/course";

export interface RouteCourseTab {
  _id: string;
  title: string;
}

export interface RouteCoursesResponse {
  routes: RouteCourseTab[];
  courses: BackendCourse[];
}

export interface FilterItem {
  _id: string;
  title: string;
  slug?: string;
  description?: string;
  short_description?: string;
  badge?: string;
  image?: string;
  fullImageUrl?: string;
  tags?: string[];
}

async function fetchAndDecryptFilter(endpoint: string): Promise<FilterItem[]> {
  try {
    const res = await api.get(endpoint);
    const json = res.data;
    if (json && json.data) {
      const decrypted = decrypt(json.data);
      if (decrypted && decrypted.success && decrypted.data) {
        return decrypted.data;
      }
    }
    return [];
  } catch (error) {
    console.error(`[filters.service] Failed to fetch filters from ${endpoint}:`, error);
    return [];
  }
}

export function getSubjects(pageSize?: number): Promise<FilterItem[]> {
  const url = pageSize ? `/frontend/subject?pageSize=${pageSize}` : "/frontend/subject";
  return fetchAndDecryptFilter(url);
}

export function getQualifications(): Promise<FilterItem[]> {
  return fetchAndDecryptFilter("/frontend/qualifications");
}

export function getModes(): Promise<FilterItem[]> {
  return fetchAndDecryptFilter("/frontend/modes");
}

export function getDurations(): Promise<FilterItem[]> {
  return fetchAndDecryptFilter("/frontend/durations");
}

export function getFundings(): Promise<FilterItem[]> {
  return fetchAndDecryptFilter("/frontend/fundings");
}

export function getLocations(): Promise<FilterItem[]> {
  return fetchAndDecryptFilter("/frontend/locations");
}

export function getStudyRoutes(): Promise<FilterItem[]> {
  return fetchAndDecryptFilter("/frontend/study-routes");
}

export interface StudyFilterPayload {
  requireCollection?: "subjects" | "routes" | string;
  subject?: string;
  qualification?: string;
  mode?: string;
  location?: string;
  duration?: string;
  route?: string;
  funding?: string;
  keyword?: string;
  keyword_search?: string;
}

export interface FilteredStudyItem {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  link: string;
}

export async function filterStudyItems(payload: StudyFilterPayload): Promise<FilteredStudyItem[]> {
  try {
    const res = await api.post("/frontend/study-filter", {
      data: encrypt(payload)
    });
    const json = res?.data;
    if (json && json.data) {
      const decrypted = decrypt(json.data);
      if (decrypted && decrypted.success && Array.isArray(decrypted.data)) {
        return decrypted.data;
      }
    }
    return [];
  } catch (error) {
    console.error("[filters.service] Failed to filter study items:", error);
    return [];
  }
}

export async function getRouteCourses(routeId?: string): Promise<RouteCoursesResponse> {
  try {
    const payload = routeId && routeId !== "all" ? { routeId } : {};
    const res = await api.post("/frontend/study-filter/route-courses", {
      data: encrypt(payload),
    });
    const json = res?.data;
    if (json && json.data) {
      const decrypted = decrypt(json.data);
      if (decrypted && decrypted.success && decrypted.data) {
        return {
          routes: Array.isArray(decrypted.data.routes) ? decrypted.data.routes : [],
          courses: Array.isArray(decrypted.data.courses) ? decrypted.data.courses : [],
        };
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn("[filters.service] Error fetching route courses:", message);
  }
  return { routes: [], courses: [] };
}
