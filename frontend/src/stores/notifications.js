import { defineStore } from 'pinia';
import { ref } from 'vue';

// App-wide toast messages, usable from any view or component.
export const useNotificationStore = defineStore('notifications', () => {
  const items = ref([]);
  const MAX_VISIBLE = 3;
  let nextId = 1;

  function dismiss(id) {
    items.value = items.value.filter((item) => item.id !== id);
  }

  function notify(message, type = 'info', timeout = 4000) {
    const id = nextId++;
    items.value.push({ id, message, type });
    // Keep the stack short so toasts never cover the page
    if (items.value.length > MAX_VISIBLE) items.value = items.value.slice(-MAX_VISIBLE);
    if (timeout) setTimeout(() => dismiss(id), timeout);
    return id;
  }

  const success = (message) => notify(message, 'success');
  const error = (message) => notify(message, 'error', 6000);

  return { items, notify, success, error, dismiss };
});