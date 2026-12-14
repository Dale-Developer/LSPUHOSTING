import { apiRequest } from "./client";

export const getClasses = (includeArchived = false, includeStudentArchived = false) => {
  const params = new URLSearchParams();

  if (includeArchived) {
    params.set("include_archived", "true");
  }

  if (includeStudentArchived) {
    params.set("include_student_archived", "true");
  }

  const query = params.toString();

  return apiRequest(query ? `/classes?${query}` : "/classes");
};
export const getClass = (classId) => apiRequest(`/classes/${classId}`);
export const getClassStudents = (classId) => apiRequest(`/classes/${classId}/students`);
export const createClass = (payload) =>
  apiRequest("/classes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const updateClass = (classId, payload) =>
  apiRequest(`/classes/${classId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
export const joinClass = (classCode) =>
  apiRequest("/classes/join", {
    method: "POST",
    body: JSON.stringify({ classCode }),
  });


export const updateStudentClassArchive = (classId, archived) =>
  apiRequest(`/classes/${classId}/student-archive`, {
    method: "PUT",
    body: JSON.stringify({ archived }),
  });
