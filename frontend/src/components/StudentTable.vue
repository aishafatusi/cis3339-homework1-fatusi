<script setup>
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, default: '' },
  showActions: { type: Boolean, default: true },
  deletingId: { type: String, default: '' },
  actionLabel: { type: String, default: 'Delete' }
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="responsive-table">
      <caption v-if="caption" class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">ID</th>
          <th scope="col">Phone</th>
          <th scope="col">Zip</th>
          <th v-if="showActions" scope="col" class="actions">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.enrollmentId ?? student._id">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="Zip">{{ student.zip }}</td>
          <td v-if="showActions" class="actions">
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="deletingId === (student.enrollmentId ?? student._id)"
              :aria-label="`${actionLabel} ${student.name}`"
              @click="$emit('delete', student)"
            >
              {{ deletingId === (student.enrollmentId ?? student._id) ? 'Working…' : actionLabel }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>