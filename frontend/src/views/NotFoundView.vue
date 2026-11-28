<script setup>
import PanelCard from '@/components/PanelCard.vue';
</script>

<template>
  <PanelCard title="Page not found" heading-id="not-found-heading">
    <p>The page you are looking for does not exist.</p>
    <RouterLink to="/" class="btn btn-primary">Go to Students</RouterLink>
  </PanelCard>
</template>