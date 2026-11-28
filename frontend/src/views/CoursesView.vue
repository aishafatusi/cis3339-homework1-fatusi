<script setup>
import { ref, onMounted } from 'vue';
import PanelCard from '@/components/PanelCard.vue';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notify = useNotificationStore();
const deletingId = ref('');

onMounted(() => {
  courseStore.fetchCourses();
});

async function onDelete(course) {
  if (!window.confirm(`Delete course ${course.courseId}? This also removes all of its enrollments.`)) return;
  deletingId.value = course._id;
  try {
    const { message, enrollmentsRemoved } = await courseStore.deleteCourse(course._id);
    notify.success(
      enrollmentsRemoved
        ? `${message} (${enrollmentsRemoved} enrollment${enrollmentsRemoved === 1 ? '' : 's'} removed)`
        : message
    );
  } catch (err) {
    notify.error(err.message);
  } finally {
    deletingId.value = '';
  }
}
</script>

<template>
  <div>
    <header class="page-header">
      <h1>Courses</h1>
      <p>Add new courses and manage the course catalog.</p>
    </header>

    <div class="grid grid-sidebar">
      <PanelCard title="Add a Course" heading-id="add-course-heading">
        <CourseForm />
      </PanelCard>

      <PanelCard
        title="List of Classes"
        heading-id="list-courses-heading"
        :subtitle="courseStore.loaded ? `${courseStore.count} course${courseStore.count === 1 ? '' : 's'}` : ''"
      >
        <template #actions>
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            :disabled="courseStore.loading"
            @click="courseStore.fetchCourses()"
          >
            Refresh
          </button>
        </template>
        <div aria-live="polite">
          <StatusMessage v-if="courseStore.loading && !courseStore.loaded" type="loading" message="Loading courses…" />
          <StatusMessage
            v-else-if="courseStore.error"
            type="error"
            :message="courseStore.error"
            @retry="courseStore.fetchCourses()"
          />
          <CourseTable
            v-else-if="courseStore.count"
            :courses="courseStore.courses"
            :deleting-id="deletingId"
            @delete="onDelete"
          />
          <StatusMessage v-else type="empty" message="No courses yet. Add your first course using the form." />
        </div>
      </PanelCard>
    </div>
  </div>
</template>