<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  headingId: { type: String, default: undefined }
});
</script>

<template>
  <section class="card" :aria-labelledby="headingId">
    <header class="card-header">
      <div>
        <h2 :id="headingId">{{ title }}</h2>
        <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 1.25rem;
  min-width: 0;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}
h2 {
  font-size: 1.15rem;
}
.subtitle {
  margin: 0.25rem 0 0;
  color: var(--color-muted);
  font-size: 0.9rem;
}
</style>