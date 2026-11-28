<script setup>
import { ref } from 'vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notify = useNotificationStore();

const term = ref(studentStore.searchTerm);
const error = ref('');

async function onSubmit() {
  error.value = '';
  if (!term.value.trim()) {
    error.value = 'Enter a student name or ID to search.';
    return;
  }
  try {
    await studentStore.searchStudents(term.value);
  } catch (err) {
    notify.error(err.message);
  }
}

function onClear() {
  term.value = '';
  error.value = '';
  studentStore.clearSearch();
}
</script>

<template>
  <form class="form" role="search" novalidate @submit.prevent="onSubmit">
    <div class="form-row">
      <div class="field">
        <label for="studentSearch">Student Name or ID</label>
        <input
          id="studentSearch"
          v-model="term"
          type="search"
          placeholder="e.g. John or 1001"
          :aria-invalid="error ? 'true' : 'false'"
          :aria-describedby="error ? 'studentSearch-error' : undefined"
        />
      </div>
      <button type="submit" class="btn btn-primary" :disabled="studentStore.searching">
        {{ studentStore.searching ? 'Searching…' : 'Search' }}
      </button>
      <button v-if="studentStore.hasSearched" type="button" class="btn btn-secondary" @click="onClear">
        Clear
      </button>
    </div>
    <span v-if="error" id="studentSearch-error" class="field-error">
      {{ error }}
    </span>
  </form>
</template>