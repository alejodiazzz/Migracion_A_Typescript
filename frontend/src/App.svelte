<script>
  import { onMount } from 'svelte';
  import Login from './lib/Login.svelte';
  import Mesas from './lib/Mesas.svelte';
  import MeseroView from './lib/MeseroView.svelte';
  import CocineroView from './lib/CocineroView.svelte';
  import AdminView from './lib/AdminView.svelte';

  let user = null;
  let currentView = 'mesas'; // 'mesas' o 'menu' para el guest

  let productos = [];
  let error = null;

  function handleLoginSuccess(event) {
    user = event.detail.user;
    if (user.role === 'guest') {
      loadMenu();
    }
  }

  async function loadMenu() {
    try {
      const response = await fetch('/api/productos');
      if (!response.ok) {
        throw new Error('No se pudo cargar el menú');
      }
      productos = await response.json();
    } catch (err) {
      error = err.message;
    }
  }
</script>

{#if !user}
  <Login on:loginSuccess={handleLoginSuccess} />
{:else if user.role === 'guest'}
  <div class="guest-view">
    <nav class="tabs">
      <button on:click={() => currentView = 'mesas'} class:active={currentView === 'mesas'}>
        Mesas
      </button>
      <button on:click={() => currentView = 'menu'} class:active={currentView === 'menu'}>
        Menú
      </button>
    </nav>

    {#if currentView === 'mesas'}
      <Mesas />
    {:else}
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
    {/if}
  </div>
{:else if user.role === 'mesero'}
  <MeseroView />
{:else if user.role === 'cocinero'}
  <CocineroView />
{:else if user.role === 'admin'}
  <AdminView />
{/if}

<style>
  :global(body) {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
      Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    background-color: #f4f4f9;
    color: #333;
    margin: 0;
  }

  .tabs {
    background-color: #fff;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    display: flex;
    justify-content: center;
    padding: 0.5rem;
  }

  .tabs button {
    background: none;
    border: none;
    padding: 1rem 1.5rem;
    font-size: 1rem;
    cursor: pointer;
    color: #555;
    border-bottom: 2px solid transparent;
    transition: color 0.2s, border-bottom-color 0.2s;
  }

  .tabs button.active {
    color: #c75f00;
    border-bottom-color: #c75f00;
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