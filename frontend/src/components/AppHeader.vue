<script setup>
const links = [
  { to: '/', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' }
];
</script>

<template>
  <header class="header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand">
        <span aria-hidden="true">🎓</span>
        Student Management
      </RouterLink>
      <nav aria-label="Main navigation">
        <ul>
          <li v-for="link in links" :key="link.to">
            <RouterLink :to="link.to" exact-active-class="active" active-class="">
              {{ link.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: #0f1d40;
  color: #fff;
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}
.brand {
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  font-size: 1.1rem;
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
ul {
  list-style: none;
  display: flex;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  flex-wrap: wrap;
}
nav a {
  display: block;
  padding: 0.45rem 0.85rem;
  border-radius: 8px;
  color: #c7d2fe;
  text-decoration: none;
  font-weight: 500;
}
nav a:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}
nav a.active {
  color: #fff;
  background: rgba(255, 255, 255, 0.16);
}
nav a:focus-visible,
.brand:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}
</style>