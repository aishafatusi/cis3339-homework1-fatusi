<script setup>
import AppHeader from '@/components/AppHeader.vue';
import ToastList from '@/components/ToastList.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" class="container page" tabindex="-1">
    <RouterView />
  </main>
  <footer class="footer">
    <div class="container">CIS 3339 · Student Management System</div>
  </footer>
  <ToastList />
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: -999px;
  top: 0.5rem;
  background: #fff;
  padding: 0.5rem 0.8rem;
  border-radius: 6px;
  z-index: 100;
}
.skip-link:focus {
  left: 0.5rem;
}
main:focus {
  outline: none;
}
.footer {
  border-top: 1px solid var(--color-border);
  padding: 1.25rem 0;
  color: var(--color-muted);
  font-size: 0.85rem;
}
</style>