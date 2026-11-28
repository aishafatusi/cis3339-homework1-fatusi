<script setup>
import { ref, computed } from 'vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const notify = useNotificationStore();

const selectedStudent = ref('');
const selectedCourse = ref('');
const errors = ref({});
const submitting = ref(false);

const noData = computed(
  () => studentStore.loaded && courseStore.loaded && (!studentStore.count || !courseStore.count)
);

async function onSubmit() {
  errors.value = {};
  if (!selectedStudent.value) errors.value.student = 'Select a student.';
  if (!selectedCourse.value) errors.value.course = 'Select a course.';
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const { message } = await enrollmentStore.enroll(selectedStudent.value, selectedCourse.value);
    notify.success(message);
    selectedStudent.value = '';
  } catch (err) {
    notify.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <p v-if="noData" class="hint-box">
      You need at least one student and one course before enrolling.
      <RouterLink v-if="!studentStore.count" to="/">Add a student</RouterLink>
      <template v-if="!studentStore.count && !courseStore.count"> · </template>
      <RouterLink v-if="!courseStore.count" to="/courses">Add a course</RouterLink>
    </p>

    <div class="field">
      <label for="enrollStudent">Select Student<span class="required" aria-hidden="true">*</span></label>
      <select
        id="enrollStudent"
        v-model="selectedStudent"
        required
        :disabled="studentStore.loading"
        :aria-invalid="errors.student ? 'true' : 'false'"
        :aria-describedby="errors.student ? 'enrollStudent-error' : undefined"
      >
        <option value="">{{ studentStore.loading ? 'Loading students…' : '-- Select Student --' }}</option>
        <option v-for="s in studentStore.students" :key="s._id" :value="s._id">
          {{ s.name }} ({{ s.studentId }})
        </option>
      </select>
      <span v-if="errors.student" id="enrollStudent-error" class="field-error">{{ errors.student }}</span>
    </div>

    <div class="field">
      <label for="enrollCourse">Select Course<span class="required" aria-hidden="true">*</span></label>
      <select
        id="enrollCourse"
        v-model="selectedCourse"
        required
        :disabled="courseStore.loading"
        :aria-invalid="errors.course ? 'true' : 'false'"
        :aria-describedby="errors.course ? 'enrollCourse-error' : undefined"
      >
        <option value="">{{ courseStore.loading ? 'Loading courses…' : '-- Select Course --' }}</option>
        <option v-for="c in courseStore.courses" :key="c._id" :value="c._id">
          {{ courseStore.courseLabel(c) }}
        </option>
      </select>
      <span v-if="errors.course" id="enrollCourse-error" class="field-error">{{ errors.course }}</span>
    </div>

    <div>
      <button type="submit" class="btn btn-primary" :disabled="submitting || noData">
        {{ submitting ? 'Enrolling…' : 'Enroll Student' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.hint-box {
  margin: 0;
  padding: 0.75rem 0.9rem;
  border-radius: 8px;
  background: var(--color-primary-soft);
  font-size: 0.92rem;
}
</style>