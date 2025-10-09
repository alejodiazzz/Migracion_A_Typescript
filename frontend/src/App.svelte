<script>
  import { onMount } from 'svelte';

  let productos = [];
  let error = null;

  onMount(async () => {
    try {
      const response = await fetch('/api/productos');
      if (!response.ok) {
        throw new Error('No se pudo cargar el menú');
      }
      productos = await response.json();
    } catch (err) {
      error = err.message;
    }
  });
</script>

<main>
  <h1>Menú de la Cafetería</h1>

  {#if error}
    <p class="error">{error}</p>
  {:else if productos.length === 0}
    <p>Cargando menú...</p>
  {:else}
    <div class="menu-grid">
      {#each productos as producto}
        <div class="card">
          <h2>{producto.nombre}</h2>
          <p>{producto.descripcion || 'Sin descripción'}</p>
          <p class="precio">${producto.precio}</p>
        </div>
      {/each}
    </div>
  {/if}
</main>

<style>
  :global(body) {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
      Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    background-color: #f4f4f9;
    color: #333;
  }

  main {
    max-width: 900px;
    margin: 0 auto;
    padding: 1.5rem;
    text-align: center;
  }

  h1 {
    color: #3d3d3d;
    font-size: 2.5rem;
    margin-bottom: 2rem;
  }

  .menu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1.5rem;
  }

  .card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
    text-align: left;
    transition: transform 0.2s;
  }

  .card:hover {
    transform: translateY(-5px);
  }

  h2 {
    font-size: 1.25rem;
    margin: 0 0 0.5rem 0;
    color: #c75f00;
  }

  .precio {
    font-size: 1.1rem;
    font-weight: bold;
    color: #333;
    text-align: right;
    margin-top: 1rem;
  }
  
  .error {
    color: #d9534f;
  }
</style>