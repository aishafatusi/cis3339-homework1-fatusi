import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services/api';
import { useEnrollmentStore } from './enrollments';

export const useStudentStore = defineStore('students', () => {
  // All students (used to populate the enrollment dropdown)
  const students = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  // Search state for the Students page
  const searchTerm = ref('');
  const searchResults = ref([]);
  const searching = ref(false);
  const hasSearched = ref(false);

  const count = computed(() => students.value.length);

  async function fetchStudents() {
    loading.value = true;
    error.value = '';
    try {
      students.value = await api.getStudents();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function searchStudents(term) {
    searchTerm.value = term.trim();
    searching.value = true;
    try {
      searchResults.value = await api.getStudents(searchTerm.value);
      hasSearched.value = true;
    } finally {
      searching.value = false;
    }
  }

  function clearSearch() {
    searchTerm.value = '';
    searchResults.value = [];
    hasSearched.value = false;
  }

  async function addStudent(student) {
    const { student: created, message } = await api.addStudent(student);
    students.value = [...students.value, created].sort((a, b) => a.name.localeCompare(b.name));
    return { created, message };
  }

  async function deleteStudent(id) {
    const result = await api.deleteStudent(id);
    students.value = students.value.filter((s) => s._id !== id);
    searchResults.value = searchResults.value.filter((s) => s._id !== id);
    // The student's enrollments were removed on the server; keep the roster in sync
    useEnrollmentStore().removeStudentLocally(id);
    return result;
  }

  return {
    students,
    loading,
    loaded,
    error,
    count,
    searchTerm,
    searchResults,
    searching,
    hasSearched,
    fetchStudents,
    searchStudents,
    clearSearch,
    addStudent,
    deleteStudent
  };
});