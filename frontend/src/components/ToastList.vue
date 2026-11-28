<script setup>
import { storeToRefs } from 'pinia';
import { useNotificationStore } from '@/stores/notifications';

const store = useNotificationStore();
const { items } = storeToRefs(store);
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="item in items"
        :key="item.id"
        class="toast"
        :class="item.type"
        :role="item.type === 'error' ? 'alert' : 'status'"
      >
        <span class="icon" aria-hidden="true">{{ item.type === 'error' ? '⚠' : item.type === 'success' ? '✓' : 'ℹ' }}</span>
        <span class="msg">{{ item.message }}</span>
        <button type="button" class="close" aria-label="Dismiss notification" @click="store.dismiss(item.id)">×</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  display: grid;
  gap: 0.5rem;
  z-index: 50;
  width: min(380px, calc(100vw - 2rem));
}
.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.75rem 0.9rem;
  border-radius: var(--radius);
  background: #fff;
  border: 1px solid var(--color-border);
  border-left-width: 4px;
  box-shadow: 0 8px 24px rgba(16, 24, 40, 0.12);
}
.toast.success {
  border-left-color: var(--color-success);
}
.toast.success .icon {
  color: var(--color-success);
}
.toast.error {
  border-left-color: var(--color-danger);
}
.toast.error .icon {
  color: var(--color-danger);
}
.toast.info {
  border-left-color: var(--color-primary);
}
.msg {
  flex: 1;
}
.close {
  background: none;
  border: none;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  color: var(--color-muted);
  padding: 0 0.2rem;
}
.close:focus-visible {
  outline: 2px solid var(--color-primary);
  border-radius: 4px;
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>