<script setup>
// Shared loading / empty / error / success state block
defineProps({
  type: {
    type: String,
    default: 'empty',
    validator: (v) => ['loading', 'empty', 'error', 'success'].includes(v)
  },
  message: { type: String, required: true }
});
defineEmits(['retry']);
</script>

<template>
  <div class="status" :class="type" :role="type === 'error' ? 'alert' : 'status'">
    <span v-if="type === 'loading'" class="spinner" aria-hidden="true"></span>
    <span v-else class="icon" aria-hidden="true">
      {{ type === 'error' ? '⚠' : type === 'success' ? '✓' : '○' }}
    </span>
    <span class="text">{{ message }}</span>
    <button v-if="type === 'error'" type="button" class="btn btn-secondary btn-sm" @click="$emit('retry')">
      Retry
    </button>
  </div>
</template>

<style scoped>
.status {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.9rem 1rem;
  border-radius: 8px;
  border: 1px dashed var(--color-border);
  color: var(--color-muted);
  background: #fafbfd;
}
.text {
  flex: 1;
}
.status.error {
  border-style: solid;
  border-color: #f2c4c4;
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.status.success {
  border-style: solid;
  border-color: #b7e2c4;
  background: var(--color-success-soft);
  color: var(--color-success);
}
.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 2s;
  }
}
</style>