<script setup>
import { reactive, ref, watch } from 'vue';
import FormField from './FormField.vue';
import { validateCourse } from '@/utils/validators';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notify = useNotificationStore();

const blank = () => ({ courseId: '', name: '' });
const form = reactive(blank());
const errors = ref({});
const submitting = ref(false);

// Clear a field's error as soon as the user edits that field
for (const key of Object.keys(form)) {
  watch(
    () => form[key],
    () => {
      if (errors.value[key]) {
        const { [key]: _removed, ...rest } = errors.value;
        errors.value = rest;
      }
    }
  );
}

async function onSubmit() {
  errors.value = validateCourse(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const { message } = await courseStore.addCourse({ ...form });
    notify.success(message);
    Object.assign(form, blank());
  } catch (err) {
    if (err.status === 409) errors.value = { courseId: err.message };
    notify.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <FormField
      id="classId"
      v-model="form.courseId"
      label="Class ID"
      required
      placeholder="e.g. CIS 3339"
      :maxlength="20"
      :error="errors.courseId"
    />
    <FormField
      id="className"
      v-model="form.name"
      label="Class Name"
      required
      placeholder="e.g. Enterprise Applications Development"
      :maxlength="150"
      :error="errors.name"
    />
    <div>
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add Course' }}
      </button>
    </div>
  </form>
</template>