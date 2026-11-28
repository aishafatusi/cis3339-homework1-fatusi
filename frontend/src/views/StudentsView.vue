<script setup>
import { ref, onMounted } from 'vue';
import PanelCard from '@/components/PanelCard.vue';
import StudentSearchForm from '@/components/StudentSearchForm.vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentTable from '@/components/StudentTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notify = useNotificationStore();
const deletingId = ref('');

onMounted(() => {
  if (!studentStore.loaded) studentStore.fetchStudents();
});

async function onDelete(student) {
  if (!window.confirm(`Delete student ${student.name}? This also removes their enrollments.`)) return;
  deletingId.value = student._id;
  try {
    const { message, enrollmentsRemoved } = await studentStore.deleteStudent(student._id);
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
      <h1>Students</h1>
      <p>Search, add, and remove students. {{ studentStore.loaded ? `${studentStore.count} on file.` : '' }}</p>
    </header>

    <div class="grid grid-sidebar">
      <PanelCard title="Add a Student" heading-id="add-student-heading">
        <StudentForm />
      </PanelCard>

      <div class="grid">
        <PanelCard title="Search for a Student" heading-id="search-student-heading">
          <StudentSearchForm />
        </PanelCard>

        <PanelCard title="Result" heading-id="result-heading" subtitle="Search results appear here.">
          <div aria-live="polite">
            <StatusMessage v-if="studentStore.searching" type="loading" message="Searching…" />
            <template v-else-if="studentStore.hasSearched">
              <StudentTable
                v-if="studentStore.searchResults.length"
                :students="studentStore.searchResults"
                :caption="`Search results for ${studentStore.searchTerm}`"
                :deleting-id="deletingId"
                @delete="onDelete"
              />
              <StatusMessage
                v-else
                type="empty"
                :message="`Cannot find a student matching “${studentStore.searchTerm}”.`"
              />
            </template>
            <StatusMessage v-else type="empty" message="Search by name or student ID to see results." />
          </div>
        </PanelCard>
      </div>
    </div>
  </div>
</template>