<script lang="ts">
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';

  // Interfaces para tipar los datos
  interface ProductoPedidoDetalle {
    _id: string;
    nombre: string;
    precio: number;
  }

  interface PedidoItemDetalle {
    producto: ProductoPedidoDetalle;
    cantidad: number;
  }

  interface PedidoInfo {
    _id?: string;
    estado: string;
    productos: PedidoItemDetalle[];
    total: number;
  }

  interface Mesa {
    _id: string;
    numeroMesa: number;
    estado: 'Libre' | 'Ocupada' | 'Reservada';
    capacidad: number;
    pedidoId?: string;
  }

  interface SelectedMesa extends Mesa {
    pedido: PedidoInfo | null;
  }

  let mesas: Mesa[] = [];
  let error: string | null = null;
  let selectedMesa: SelectedMesa | null = null;
  let loadingPedido: boolean = false;

  // Cargar las mesas al montar el componente
  onMount(async () => {
    try {
      console.log('Cargando mesas desde /api/mesas...');
      const response = await fetch('/api/mesas');
      if (!response.ok) throw new Error(`No se pudo cargar las mesas: ${response.status} - ${response.statusText}`);
      mesas = await response.json();
      console.log('Mesas cargadas:', mesas);
    } catch (err: any) {
      error = err.message;
      console.error('Error al cargar mesas:', err);
    }
  });

  // Mostrar detalles del pedido de una mesa ocupada
  async function showOrderDetails(mesa: Mesa): Promise<void> {
    if (mesa.estado !== 'Ocupada') return;
    selectedMesa = { ...mesa, pedido: null }; // Reiniciar pedido
    loadingPedido = true;
    try {
      console.log(`Cargando estado para mesa ${mesa.numeroMesa} desde /api/mesas/${mesa._id}/estado...`);
      const response = await fetch(`/api/mesas/${mesa._id}/estado`);
      if (!response.ok) throw new Error(`Error al consultar el estado: ${response.status} - ${response.statusText}`);
      const data: { pedido: PedidoInfo } = await response.json();
      if (selectedMesa) {
        selectedMesa.pedido = data.pedido;
      }
      console.log('Estado cargado:', selectedMesa?.pedido);
    } catch (err: any) {
      error = `Error al cargar el estado: ${err.message}`;
      console.error('Error detallado:', err);
      if (selectedMesa) {
        selectedMesa.pedido = { estado: 'Sin datos disponibles', productos: [], total: 0 };
      }
    } finally {
      loadingPedido = false;
    }
  }

  // Cerrar el modal
  function closeModal(): void {
    selectedMesa = null;
    error = null; // Limpiar error al cerrar
  }
</script>

<div class="mesas-container" transition:fade>
  <h1>Estado de las Mesas</h1>
  {#if error}
    <p class="error" transition:fade>{error}</p>
  {/if}

  <div class="mesas-grid">
    {#each mesas as mesa (mesa._id)}
      <button
        class="mesa-card"
        class:ocupada={mesa.estado === 'Ocupada'}
        class:disponible={mesa.estado === 'Libre' || mesa.estado === 'Reservada'}
        on:click={() => showOrderDetails(mesa)}
        disabled={mesa.estado !== 'Ocupada'}
        aria-label={`Mesa ${mesa.numeroMesa}, estado: ${mesa.estado}`}
      >
        <h2>Mesa {mesa.numeroMesa}</h2>
        <p class="estado">{mesa.estado}</p>
      </button>
    {/each}
    {#if mesas.length === 0 && !error}
      <p>Cargando mesas...</p>
    {/if}
  </div>

  {#if selectedMesa}
    <div class="modal-backdrop" on:click|self={closeModal} transition:fade>
      <div class="modal-content" on:click|stopPropagation>
        <h3>Detalles de la Mesa {selectedMesa.numeroMesa}</h3>
        {#if loadingPedido}
          <p class="loading">Cargando información del pedido...</p>
        {:else if selectedMesa.pedido}
          <div class="pedido-details">
            <p><strong>Estado del Pedido:</strong> {selectedMesa.pedido.estado || 'No disponible'}</p>
            {#if selectedMesa.pedido.productos}
              <div class="pedido-items">
                <p><strong>Items en el pedido:</strong></p>
                <ul>
                  {#each selectedMesa.pedido.productos as item}
                    <li>{item.cantidad} x {item.producto?.nombre || 'Producto no disponible'} (${(item.cantidad * (item.producto?.precio || 0)).toFixed(2)})</li>
                  {/each}
                </ul>
                <p><strong>Total:</strong> ${selectedMesa.pedido.total?.toFixed(2) || '0.00'}</p>
              </div>
            {/if}
          </div>
        {:else}
          <p>No se encontraron datos del pedido.</p>
        {/if}
        <button class="btn-close" on:click={closeModal}>Cerrar</button>
      </div>
    </div>
  {/if}
</div>

<style>
  /* (El estilo permanece igual que el anterior, no hay cambios) */
  .mesas-container {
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

  .mesas-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 1.5rem;
  }

  .mesa-card {
    all: unset;
    display: block;
    width: 100%;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
    text-align: center;
    transition: transform 0.2s, box-shadow 0.2s;
    border-left: 5px solid #ccc;
    cursor: default;
  }

  .mesa-card.ocupada {
    border-left-color: #d9534f;
    cursor: pointer;
  }

  .mesa-card.disponible {
    border-left-color: #5cb85c;
  }

  .mesa-card.ocupada:hover,
  .mesa-card.ocupada:focus {
    transform: translateY(-5px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
  }

  h2 {
    font-size: 1.5rem;
    margin: 0 0 0.5rem 0;
    color: #333;
  }

  .estado {
    font-size: 1rem;
    font-weight: bold;
    text-transform: capitalize;
  }

  .ocupada .estado {
    color: #d9534f;
  }

  .disponible .estado {
    color: #5cb85c;
  }

  .error {
    color: #d9534f;
    background-color: #f8d7da;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    margin-bottom: 1rem;
  }

  .modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }

  .modal-content {
    background: #fff;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    width: 90%;
    max-width: 500px;
    text-align: left;
    position: relative;
  }

  .pedido-details {
    margin-bottom: 1rem;
  }

  .pedido-items {
    margin-top: 1rem;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0.5rem 0;
  }

  li {
    margin-bottom: 0.25rem;
    font-size: 0.95rem;
  }

  .loading {
    font-style: italic;
    color: #6c757d;
  }

  .btn-close {
    background: #c75f00;
    color: #fff;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-top: 1rem;
    transition: background 0.2s;
  }

  .btn-close:hover {
    background: #a54e00;
  }

  @media (max-width: 768px) {
    .mesas-grid {
      grid-template-columns: 1fr;
    }
    .modal-content {
      width: 95%;
    }
  }
</style>