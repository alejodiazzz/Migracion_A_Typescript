<script>
  import { onMount } from 'svelte';

  let mesas = [];
  let error = null;
  let selectedMesa = null;
  let pedidoInfo = null;
  let loadingPedido = false;

  onMount(async () => {
    try {
      const response = await fetch('/api/mesas');
      if (!response.ok) throw new Error('No se pudo cargar la información de las mesas');
      mesas = await response.json();
    } catch (err) {
      error = err.message;
    }
  });

  async function showOrderDetails(mesa) {
    if (mesa.estado !== 'ocupada') return;

    selectedMesa = mesa;
    loadingPedido = true;
    pedidoInfo = null;
    error = null;

    try {
      const response = await fetch(`/api/pedidos/mesa/${mesa._id}`);
      if (!response.ok) throw new Error('Error al consultar el pedido');
      
      const data = await response.json();
      if (data.message) { // Backend returns a message if no active order
        pedidoInfo = { estado: data.message };
      } else {
        pedidoInfo = data;
      }
    } catch (err) {
      error = err.message;
    } finally {
      loadingPedido = false;
    }
  }

  function closeModal() {
    selectedMesa = null;
  }

  function handleBackdropKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      closeModal();
    }
  }
</script>

<div class="mesas-container">
  <h1>Estado de las Mesas</h1>
  {#if error}
    <p class="error">{error}</p>
  {/if}

  <div class="mesas-grid">
    {#each mesas as mesa}
      <button class="mesa-card" class:ocupada={mesa.estado === 'ocupada'} class:disponible={mesa.estado === 'disponible'} on:click={() => showOrderDetails(mesa)} disabled={mesa.estado !== 'ocupada'}>
        <h2>Mesa {mesa.numero}</h2>
        <p class="estado">{mesa.estado}</p>
      </button>
    {/each}
  </div>
</div>

{#if selectedMesa}
<div class="modal-backdrop" on:click={closeModal} on:keydown={handleBackdropKeydown} role="button" tabindex="0">
  <div class="modal-content" on:click|stopPropagation>
    <h3>Detalles de la Mesa {selectedMesa.numero}</h3>
    {#if loadingPedido}
      <p>Cargando información del pedido...</p>
    {:else if pedidoInfo}
      <p><strong>Estado del Pedido:</strong> {pedidoInfo.estado}</p>
      {#if pedidoInfo.productos}
        <p><strong>Items en el pedido:</strong> {pedidoInfo.productos.length}</p>
      {/if}
    {:else}
      <p>No se encontró información del pedido.</p>
    {/if}
    <button class="btn btn-secondary" on:click={closeModal}>Cerrar</button>
  </div>
</div>
{/if}

<style>
  .mesas-container {
    padding: 1.5rem;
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
    max-width: 900px;
    margin: 0 auto;
  }

  .mesa-card {
    all: unset; /* Reset button styles */
    display: block;
    width: 100%;
    cursor: default;
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    padding: 1.5rem;
    text-align: center;
    transition: transform 0.2s, box-shadow 0.2s;
    border-left: 5px solid #ccc;
  }

  .mesa-card.disponible {
    border-left-color: #5cb85c;
  }

  .mesa-card.ocupada {
    border-left-color: #d9534f;
    cursor: pointer;
  }

  .mesa-card.ocupada:hover, .mesa-card.ocupada:focus {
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

  .disponible .estado {
    color: #5cb85c;
  }

  .ocupada .estado {
    color: #d9534f;
  }

  .error {
    color: #d9534f;
  }
  .mesa-card.ocupada { cursor: pointer; }

  .modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.5);
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .modal-content {
    background: white;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    width: 90%;
    max-width: 400px;
    text-align: left;
  }

  .modal-content h3 {
    margin-top: 0;
  }
</style>
