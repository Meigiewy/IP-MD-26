
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
</script>

<nav>
  <a href="/week7">หน้าหลัก</a>
  <a href="/week7/account">บัญชี</a>
</nav>

<main>
  {@render children()}
</main>
