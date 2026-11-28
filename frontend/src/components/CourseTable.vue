<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: '' }
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="responsive-table">
      <caption class="visually-hidden">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Class ID</th>
          <th scope="col">Class Name</th>
          <th scope="col" class="actions">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td data-label="Class ID"><span class="badge">{{ course.courseId }}</span></td>
          <td data-label="Class Name">{{ course.name }}</td>
          <td class="actions">
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="deletingId === course._id"
              :aria-label="`Delete course ${course.courseId}`"
              @click="$emit('delete', course)"
            >
              {{ deletingId === course._id ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>