<script setup>
import { reactive, ref, watch } from 'vue';
import FormField from './FormField.vue';
import { validateStudent } from '@/utils/validators';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notify = useNotificationStore();

const blank = () => ({ name: '', studentId: '', phone: '', zip: '' });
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
  errors.value = validateStudent(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const { message } = await studentStore.addStudent({ ...form });
    notify.success(message);
    Object.assign(form, blank());
  } catch (err) {
    if (err.status === 409) errors.value = { studentId: err.message };
    notify.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <FormField id="addName" v-model="form.name" label="Name" required :error="errors.name" autocomplete="name" :maxlength="100" />
    <FormField
      id="addId"
      v-model="form.studentId"
      label="Student ID"
      required
      inputmode="numeric"
      placeholder="e.g. 1001"
      :error="errors.studentId"
    />
    <div class="form-row">
      <FormField
        id="addPhone"
        v-model="form.phone"
        label="Phone"
        type="tel"
        required
        placeholder="555-1234"
        autocomplete="tel"
        :error="errors.phone"
      />
      <FormField
        id="addZip"
        v-model="form.zip"
        label="ZIP Code"
        required
        inputmode="numeric"
        placeholder="77001"
        autocomplete="postal-code"
        :maxlength="10"
        :error="errors.zip"
      />
    </div>
    <div>
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add Student' }}
      </button>
    </div>
  </form>
</template>