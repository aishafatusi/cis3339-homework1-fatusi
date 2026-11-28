// Thin wrapper around fetch for talking to the Express REST API.
// All URLs are relative, so the same code works with the Vite dev proxy
// and when Express serves the production build.

const BASE_URL = '/api';

async function request(method, path, body) {
  const options = { method, headers: {} };

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new Error('Cannot reach the server. Make sure the backend is running.');
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  // Students
  getStudents: (search = '') =>
    request('GET', `/students${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  addStudent: (student) => request('POST', '/students', student),
  deleteStudent: (id) => request('DELETE', `/students/${id}`),

  // Courses
  getCourses: () => request('GET', '/courses'),
  addCourse: (course) => request('POST', '/courses', course),
  deleteCourse: (id) => request('DELETE', `/courses/${id}`),

  // Enrollments
  getRoster: (courseId) => request('GET', `/enrollments?course=${encodeURIComponent(courseId)}`),
  enroll: (studentId, courseId) => request('POST', '/enrollments', { student: studentId, course: courseId }),
  dropEnrollment: (enrollmentId) => request('DELETE', `/enrollments/${enrollmentId}`)
};