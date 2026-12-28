<script lang="ts">
  import type { Resource } from '#lib/week7/resource.ts';

  let { data } = $props<{ data: {
    resources: Resource[];
    status: string;
    message: string;
  } }>();

  let isLoggedIn = $state(false);
</script>

<svelte:head>
  <title>Week 7 Resources</title>
</svelte:head>

<h1>รายการ Resources</h1>

<button onclick={() => (isLoggedIn = !isLoggedIn)}>
  {isLoggedIn ? 'Logout' : 'Login'}
</button>

<p>สถานะ: {isLoggedIn ? 'เข้าสู่ระบบแล้ว' : 'ยังไม่ได้เข้าสู่ระบบ'}</p>

{#if data.status === 'ready'}
  <ul>
    {#each data.resources as resource (resource.id)}
      <li>{resource.code} - {resource.name}</li>
    {/each}
  </ul>
{:else}
  <p>{data.message}</p>
{/if}