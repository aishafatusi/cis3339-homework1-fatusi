<script setup>
import { ref, watch } from 'vue';
import StudentTable from './StudentTable.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notify = useNotificationStore();

const selectedCourse = ref(enrollmentStore.rosterCourse?._id ?? '');
const error = ref('');
const droppingId = ref('');

// If the selected course gets deleted elsewhere, reset the selection
watch(
  () => courseStore.courses,
  (courses) => {
    if (selectedCourse.value && !courses.some((c) => c._id === selectedCourse.value)) {
      selectedCourse.value = '';
    }
  }
);

async function listStudents() {
  error.value = '';
  if (!selectedCourse.value) {
    error.value = 'Select a course to list its students.';
    return;
  }
  await enrollmentStore.fetchRoster(selectedCourse.value);
}

async function onDrop(student) {
  const course = enrollmentStore.rosterCourse;
  if (!window.confirm(`Remove ${student.name} from ${course.courseId}?`)) return;
  droppingId.value = student.enrollmentId;
  try {
    await enrollmentStore.drop(student.enrollmentId);
    notify.success(`${student.name} removed from ${course.courseId}`);
  } catch (err) {
    notify.error(err.message);
  } finally {
    droppingId.value = '';
  }
}
</script>

<template>
  <div class="roster">
    <form class="form" novalidate @submit.prevent="listStudents">
      <div class="form-row">
        <div class="field">
          <label for="rosterCourse">Select Course</label>
          <select
            id="rosterCourse"
            v-model="selectedCourse"
            :aria-invalid="error ? 'true' : 'false'"
            :aria-describedby="error ? 'rosterCourse-error' : undefined"
          >
            <option value="">-- Select Course --</option>
            <option v-for="c in courseStore.courses" :key="c._id" :value="c._id">
              {{ courseStore.courseLabel(c) }}
            </option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary" :disabled="enrollmentStore.loading">List Students</button>
      </div>
      <span v-if="error" id="rosterCourse-error" class="field-error">
        {{ error }}
      </span>
    </form>

    <div class="result" aria-live="polite">
      <StatusMessage v-if="enrollmentStore.loading" type="loading" message="Loading roster…" />
      <StatusMessage
        v-else-if="enrollmentStore.error"
        type="error"
        :message="enrollmentStore.error"
        @retry="listStudents"
      />
      <template v-else-if="enrollmentStore.rosterCourse">
        <p class="roster-title">
          <strong>{{ courseStore.courseLabel(enrollmentStore.rosterCourse) }}</strong>
          — {{ enrollmentStore.rosterCount }} student{{ enrollmentStore.rosterCount === 1 ? '' : 's' }} enrolled
        </p>
        <StudentTable
          v-if="enrollmentStore.rosterCount"
          :students="enrollmentStore.roster"
          :caption="`Students enrolled in ${enrollmentStore.rosterCourse.courseId}`"
          action-label="Remove"
          :deleting-id="droppingId"
          @delete="onDrop"
        />
        <StatusMessage v-else type="empty" message="No students are enrolled in this course yet." />
      </template>
      <StatusMessage v-else type="empty" message="Choose a course and click “List Students” to see its roster." />
    </div>
  </div>
</template>

<style scoped>
.result {
  margin-top: 1rem;
}
.roster-title {
  margin: 0 0 0.6rem;
  color: var(--color-muted);
}
.roster-title strong {
  color: var(--color-text);
}
</style>