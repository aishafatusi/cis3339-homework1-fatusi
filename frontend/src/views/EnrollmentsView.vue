<script setup>
import { computed, onMounted } from 'vue';
import PanelCard from '@/components/PanelCard.vue';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();

const loadError = computed(() => studentStore.error || courseStore.error);

function loadOptions() {
  // Always reload so the dropdowns reflect the latest data in MongoDB
  return Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]);
}

onMounted(async () => {
  await loadOptions();
  // Refresh a roster that was open when the user left this page
  if (enrollmentStore.rosterCourse) {
    enrollmentStore.fetchRoster(enrollmentStore.rosterCourse._id);
  }
});
</script>

<template>
  <div>
    <header class="page-header">
      <h1>Enrollments</h1>
      <p>Enroll students in courses and view each course's roster.</p>
    </header>

    <StatusMessage
      v-if="loadError"
      type="error"
      :message="loadError"
      class="load-error"
      @retry="loadOptions"
    />

    <div class="grid grid-sidebar">
      <PanelCard title="Enroll Student in Course" heading-id="enroll-heading">
        <EnrollmentForm />
      </PanelCard>

      <PanelCard title="Students in Course" heading-id="roster-heading">
        <CourseRoster />
      </PanelCard>
    </div>
  </div>
</template>

<style scoped>
.load-error {
  margin-bottom: 1.25rem;
}
</style>