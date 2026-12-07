import api from "@/lib/api";
import { decrypt, encrypt } from "@/lib/crypto";
import { BackendCourse } from "@/types/course";

export interface SubjectCourseTab {
  _id: string;
  title: string;
}

export interface SubjectCoursesResponse {
  subjects: SubjectCourseTab[];
  courses: BackendCourse[];
}

export async function getSubjectBySlug(slug: string): Promise<Record<string, unknown> | null> {
  if (!slug) return null;
  try {
    const res = await api.get(`/frontend/subject/get-subject/${slug}`);
    const json = res?.data;
    if (json && json.data) {
      const decrypted = decrypt(json.data);
      if (decrypted && decrypted.success && decrypted.data) {
        return decrypted.data as Record<string, unknown>;
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[subject.service] Error fetching subject slug '${slug}':`, message);
  }
  return null;
}

export async function getSubjectCourses(subjectId?: string): Promise<SubjectCoursesResponse> {
  try {
    const payload = subjectId && subjectId !== "all" ? { subjectId } : {};
    const res = await api.post("/frontend/study-filter/subject-courses", {
      data: encrypt(payload),
    });
    const json = res?.data;
    if (json && json.data) {
      const decrypted = decrypt(json.data);
      if (decrypted && decrypted.success && decrypted.data) {
        return {
          subjects: Array.isArray(decrypted.data.subjects) ? decrypted.data.subjects : [],
          courses: Array.isArray(decrypted.data.courses) ? decrypted.data.courses : [],
        };
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn("[subject.service] Error fetching subject courses:", message);
  }
  return { subjects: [], courses: [] };
}
