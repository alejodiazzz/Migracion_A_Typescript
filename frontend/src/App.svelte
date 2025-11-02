<script lang="ts">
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

  // Función para cerrar sesión
  function logout() {
    console.log('Cerrando sesión...');
    localStorage.removeItem('token');
    user = null;
    currentView = 'mesas';
  }

  // Manejar login exitoso
  function handleLoginSuccess(event) {
    console.log('Login exitoso, usuario:', event.detail.user);
    user = event.detail.user;
    if (user.rol === 'guest' || user.role === 'guest') { // Añadimos soporte para 'role'
      loadMenu();
    } else {
      console.log('Rol detectado:', user.rol || user.role); // Mostrar ambos campos
    }
  }

  // Cargar menú para guest
  async function loadMenu() {
    console.log('Cargando menú desde /api/productos...');
    try {
      const response = await fetch('/api/productos');
      if (!response.ok) {
        throw new Error(`No se pudo cargar el menú: ${response.status} - ${response.statusText}`);
      }
      productos = await response.json();
      console.log('Menú cargado:', productos);
      error = null; // Limpiar error si la carga es exitosa
    } catch (err) {
      error = `Error al cargar el menú: ${err.message}`;
      console.error('Error detallado:', err);
    }
  }

  // Verificar usuario al montar
  onMount(() => {
    console.log('Componente montado, verificando token...');
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        user = payload.usuario;
        console.log('Rol desde token:', user.rol || user.role); // Mostrar ambos campos
      } catch (err) {
        console.error('Error decodificando token:', err);
        localStorage.removeItem('token');
      }
    }
  });
</script>

{#if !user}
  <Login on:loginSuccess={handleLoginSuccess} />
{:else}
  <button class="logout-btn" on:click={logout}>Cerrar sesión</button>
  <div class="app-content">
    {#if user.rol === 'guest' || user.role === 'guest'} <!-- Añadimos soporte para 'role' -->
      <div class="guest-view" transition:fade>
        <nav class="tabs">
          <button
            on:click={() => (currentView = 'mesas')}
            class:active={currentView === 'mesas'}
          >
            Mesas
          </button>
          <button
            on:click={() => (currentView = 'menu')}
            class:active={currentView === 'menu'}
          >
            Menú
          </button>
        </nav>

        {#if currentView === 'mesas'}
          <div class="view-container">
            <Mesas />
          </div>
        {:else}
          <main class="view-container">
            <h1>Menú de la Cafetería</h1>
            {#if error}
              <p class="error">{error}</p>
            {:else if productos.length === 0 && !error}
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
    {:else if user.rol === 'Mesero' || user.role === 'Mesero'}
      <MeseroView />
    {:else if user.rol === 'Cocinero/Barista' || user.role === 'Cocinero/Barista'}
      <CocineroView />
    {:else if user.rol === 'Administrador' || user.role === 'Administrador'}
      <AdminView />
    {/if}
  </div>
{/if}

<style>
  .logout-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: #d9534f;
    color: white;
    border: none;
    border-radius: 4px;
    padding: 0.5rem 1rem;
    cursor: pointer;
    font-size: 1rem;
    z-index: 100;
    transition: background 0.2s;
  }
  .logout-btn:hover {
    background: #b52a1a;
  }
  :global(body) {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
      Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    background-color: #f4f4f9;
    color: #333;
    margin: 0;
  }

  .app-content {
    padding: 1.5rem;
    max-width: 1200px;
    margin: 0 auto;
  }

  .guest-view {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    padding: 1rem;
  }

  .tabs {
    background-color: #f8f9fa;
    display: flex;
    justify-content: center;
    padding: 0.5rem;
    border-radius: 4px 4px 0 0;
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

  .view-container {
    padding: 1.5rem;
    background: #fff;
    border-radius: 0 0 8px 8px;
  }

  main {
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
    background-color: #f8d7da;
    padding: 1rem;
    border-radius: 4px;
    margin-bottom: 1rem;
  }

  @media (max-width: 768px) {
    .tabs {
      flex-direction: column;
      align-items: center;
    }
    .tabs button {
      width: 100%;
      text-align: center;
    }
    .view-container {
      padding: 1rem;
    }
  }
</style>