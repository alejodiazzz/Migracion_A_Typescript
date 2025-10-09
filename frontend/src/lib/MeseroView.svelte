<script>
  import { onMount } from 'svelte';

  let productos = [];
  let carrito = [];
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

  function agregarAlCarrito(producto) {
    const existente = carrito.find(item => item.producto._id === producto._id);
    if (existente) {
      existente.cantidad++;
      carrito = carrito; // Trigger reactivity
    } else {
      carrito = [...carrito, { producto, cantidad: 1 }];
    }
  }

  function eliminarDelCarrito(idProducto) {
    carrito = carrito.filter(item => item.producto._id !== idProducto);
  }

  function calcularTotal() {
    return carrito.reduce((total, item) => total + item.producto.precio * item.cantidad, 0);
  }

  function confirmarPedido() {
    // Lógica para enviar el pedido al backend
    console.log('Pedido confirmado:', carrito);
    carrito = [];
  }
</script>

<div class="mesero-view">
  <div class="menu-panel">
    <h1>Menú</h1>
    {#if error}
      <p class="error">{error}</p>
    {:else if productos.length === 0}
      <p>Cargando menú...</p>
    {:else}
      <div class="menu-grid">
        {#each productos as producto}
<div class="card" on:click={() => agregarAlCarrito(producto)}>
            <h2>{producto.nombre}</h2>
            <p class="precio">${producto.precio}</p>
          </div>
        {/each}
      </div>
    {/if}
  </div>

  <div class="carrito-panel">
    <h1>Pedido</h1>
    {#if carrito.length === 0}
      <p>El carrito está vacío</p>
    {:else}
      <ul class="carrito-list">
        {#each carrito as item}
          <li>
            <span>{item.producto.nombre} (x{item.cantidad})</span>
            <span>${(item.producto.precio * item.cantidad).toFixed(2)}</span>
            <button class="btn-remove" on:click={() => eliminarDelCarrito(item.producto._id)}>Eliminar</button>
          </li>
        {/each}
      </ul>
      <div class="total">
        <strong>Total: ${calcularTotal().toFixed(2)}</strong>
      </div>
      <button class="btn-confirm" on:click={confirmarPedido}>Confirmar Pedido</button>
    {/if}
  </div>
</div>

<style>
  .mesero-view {
    display: grid;
    grid-template-columns: 2fr 1fr;
    height: 100vh;
    gap: 1rem;
    padding: 1rem;
    box-sizing: border-box;
  }

  .menu-panel, .carrito-panel {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    padding: 1.5rem;
    overflow-y: auto;
  }

  h1 {
    text-align: center;
    margin-top: 0;
    margin-bottom: 1.5rem;
    color: #3d3d3d;
  }

  .menu-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 1rem;
  }

  .card {
    background: #f9f9f9;
    border-radius: 8px;
    padding: 1rem;
    cursor: pointer;
    transition: background-color 0.2s, box-shadow 0.2s;
    border-left: 4px solid #c75f00;
  }

  .card:hover {
    background-color: #f0f0f0;
    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
  }

  h2 {
    font-size: 1.1rem;
    margin: 0 0 0.5rem 0;
  }

  .precio {
    font-size: 1rem;
    font-weight: bold;
    text-align: right;
  }

  .carrito-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .carrito-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0;
    border-bottom: 1px solid #eee;
  }

  .btn-remove {
    background: none;
    border: none;
    color: #d9534f;
    cursor: pointer;
    font-size: 0.9rem;
  }

  .total {
    margin-top: 1.5rem;
    text-align: right;
    font-size: 1.2rem;
  }

  .btn-confirm {
    width: 100%;
    padding: 0.75rem;
    background-color: #5cb85c;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-top: 1.5rem;
    transition: background-color 0.2s;
  }

  .btn-confirm:hover {
    background-color: #4cae4c;
  }

  .error {
    color: #d9534f;
  }
</style>