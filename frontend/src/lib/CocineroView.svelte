<script lang="ts">
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';

  // Definir interfaces para tipado
  interface ProductoPedido {
    _id: string;
    nombre: string;
    precio: number;
  }

  interface PedidoItem {
    producto: ProductoPedido;
    cantidad: number;
  }

  interface MesaInfo {
    _id: string;
    numero: number;
  }

  interface Pedido {
    _id: string;
    mesa: MesaInfo;
    productos: PedidoItem[];
    total: number;
    estado: string;
  }

  let pedidos: Pedido[] = [];
  let error: string | null = null;
  let isLoading: boolean = false;

  // Cargar pedidos en estado "En preparación" al montar el componente
  onMount(async () => {
    await loadPedidos();
  });

  // Función para cargar pedidos
  async function loadPedidos(): Promise<void> {
    isLoading = true;
    error = null;
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No se encontró el token de autenticación. Por favor, inicia sesión.');
      }

      const response = await fetch('/api/pedidos', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const text = await response.text();
        console.error('Respuesta del servidor (GET /api/pedidos):', text);
        throw new Error(`Error ${response.status}: ${text || 'Error al cargar los pedidos'}`);
      }

      const data: Pedido[] = await response.json();
      pedidos = data.filter(pedido => pedido.estado === 'En preparación');
    } catch (err: any) {
      error = err.message;
      console.error('Error al cargar pedidos:', err);
    } finally {
      isLoading = false;
    }
  }

  // Cambiar estado del pedido a "Listo"
  async function marcarComoListo(pedidoId: string): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No se encontró el token de autenticación.');
      }

      const response = await fetch(`/api/pedidos/${pedidoId}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: 'Listo' })
      });

      if (!response.ok) {
        const text = await response.text();
        console.error('Respuesta del servidor (PATCH /api/pedidos/:id/estado):', text);
        throw new Error(`Error ${response.status}: ${text || 'Error al actualizar el pedido'}`);
      }

      const data = await response.json();
      console.log('Estado actualizado:', data);

      await loadPedidos();
    } catch (err: any) {
      error = err.message;
      console.error('Error al marcar pedido como listo:', err);
    }
  }
</script>

<div class="cocinero-view" transition:fade>
  <h1>Vista Cocinero/Barista</h1>
  {#if isLoading}
    <p>Cargando pedidos...</p>
  {:else if error}
    <p class="error">{error}</p>
  {:else if pedidos.length === 0}
    <p>No hay pedidos en preparación.</p>
  {:else}
    <div class="pedidos-grid">
      {#each pedidos as pedido}
        <div class="pedido-card">
          <h2>Pedido para Mesa {pedido.mesa?.numero || 'N/A'}</h2>
          <ul>
            {#each pedido.productos as item}
              <li>
                {item.producto?.nombre || 'Producto desconocido'} x {item.cantidad}
              </li>
            {/each}
          </ul>
          <p><strong>Total: ${pedido.total.toFixed(2)}</strong></p>
          <button
            class="listo-btn"
            on:click={() => marcarComoListo(pedido._id)}
          >
            Marcar como Listo
          </button>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .cocinero-view {
    padding: 1.5rem;
    max-width: 900px;
    margin: 0 auto;
    text-align: center;
  }

  h1 {
    color: #3d3d3d;
    font-size: 2.5rem;
    margin-bottom: 2rem;
  }

  .pedidos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1.5rem;
  }

  .pedido-card {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
    text-align: left;
  }

  h2 {
    font-size: 1.2rem;
    color: #c75f00;
    margin-bottom: 1rem;
  }

  ul {
    list-style: none;
    padding: 0;
    margin-bottom: 1rem;
  }

  li {
    margin-bottom: 0.5rem;
  }

  .listo-btn {
    background: #5cb85c;
    color: #fff;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    width: 100%;
    transition: background 0.2s;
  }

  .listo-btn:hover {
    background: #4cae4c;
  }

  .error {
    color: #d9534f;
    background-color: #f8d7da;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    margin-bottom: 1rem;
  }
</style>
```