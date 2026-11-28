import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services/api';

export const useEnrollmentStore = defineStore('enrollments', () => {
  const rosterCourse = ref(null); // course whose roster is currently shown
  const roster = ref([]); // students enrolled in rosterCourse
  const loading = ref(false);
  const error = ref('');

  const rosterCount = computed(() => roster.value.length);

  async function fetchRoster(courseId) {
    loading.value = true;
    error.value = '';
    try {
      const data = await api.getRoster(courseId);
      rosterCourse.value = data.course;
      roster.value = data.students;
    } catch (err) {
      error.value = err.message;
      rosterCourse.value = null;
      roster.value = [];
    } finally {
      loading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    const result = await api.enroll(studentId, courseId);
    // Refresh the roster if it is showing the same course
    if (rosterCourse.value?._id === courseId) {
      await fetchRoster(courseId);
    }
    return result;
  }

  async function drop(enrollmentId) {
    const result = await api.dropEnrollment(enrollmentId);
    roster.value = roster.value.filter((s) => s.enrollmentId !== enrollmentId);
    return result;
  }

  function removeStudentLocally(studentId) {
    roster.value = roster.value.filter((s) => s._id !== studentId);
  }

  function removeCourseLocally(courseId) {
    if (rosterCourse.value?._id === courseId) {
      rosterCourse.value = null;
      roster.value = [];
    }
  }

  function clearRoster() {
    rosterCourse.value = null;
    roster.value = [];
    error.value = '';
  }

  return {
    rosterCourse,
    roster,
    rosterCount,
    loading,
    error,
    fetchRoster,
    enroll,
    drop,
    removeStudentLocally,
    removeCourseLocally,
    clearRoster
  };
});