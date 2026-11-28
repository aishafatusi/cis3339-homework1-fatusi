import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services/api';
import { useEnrollmentStore } from './enrollments';

export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  const count = computed(() => courses.value.length);

  function courseLabel(course) {
    return `${course.name} (${course.courseId})`;
  }

  async function fetchCourses() {
    loading.value = true;
    error.value = '';
    try {
      courses.value = await api.getCourses();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(course) {
    const { course: created, message } = await api.addCourse(course);
    courses.value = [...courses.value, created].sort((a, b) => a.courseId.localeCompare(b.courseId));
    return { created, message };
  }

  async function deleteCourse(id) {
    const result = await api.deleteCourse(id);
    courses.value = courses.value.filter((c) => c._id !== id);
    // The course's enrollments were removed on the server; clear a stale roster
    useEnrollmentStore().removeCourseLocally(id);
    return result;
  }

  return { courses, loading, loaded, error, count, courseLabel, fetchCourses, addCourse, deleteCourse };
});