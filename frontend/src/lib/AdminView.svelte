<script lang="ts">
  import ReportesView from './ReportesView.svelte';
  import ProductManager from './ProductManager.svelte';

  let currentView: 'productos' | 'reportes' = 'productos'; // 'productos' o 'reportes'
</script>

<div class="admin-container">
  <nav class="tabs">
    <button on:click={() => currentView = 'productos'} class:active={currentView === 'productos'}>
      Gestionar Productos
    </button>
    <button on:click={() => currentView = 'reportes'} class:active={currentView === 'reportes'}>
      Ver Reportes
    </button>
  </nav>

  <main>
    {#if currentView === 'productos'}
      <ProductManager />
    {:else if currentView === 'reportes'}
      <ReportesView />
    {/if}
  </main>
</div>

<style>
  .admin-container {
    width: 100%;
  }
  .tabs {
    background-color: #333;
    display: flex;
    justify-content: center;
  }
  .tabs button {
    background: none;
    border: none;
    color: white;
    padding: 1rem 2rem;
    cursor: pointer;
    font-size: 1rem;
    border-bottom: 3px solid transparent;
  }
  .tabs button.active {
    border-bottom-color: #c75f00;
  }
  main {
    padding: 2rem;
  }
</style>