<script lang="ts">
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';

  // Interfaces para tipado
  interface Producto {
    _id: string;
    nombre: string;
    precio: number;
    categoria: string;
    stock: number;
  }

  interface CarritoItem {
    producto: Producto;
    cantidad: number;
  }

  interface User {
    id: string;
    rol: string;
    nombre: string;
  }

  interface FacturaProducto {
    nombre: string;
    cantidad: number;
    precio: number;
  }

  interface FacturaData {
    numero: string;
    fecha: string;
    cliente: string;
    productos: FacturaProducto[];
    total: string;
  }

  let carrito: CarritoItem[] = [];
  let productos: Producto[] = [];
  let error: string | null = null;
  let datosFactura: FacturaData | null = null;
  let mostrarFactura: boolean = false;
  let user: User | null = null;

  // Cargar productos y usuario al montar
  onMount(async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const payload: { usuario: User } = JSON.parse(atob(token.split('.')[1]));
        user = payload.usuario;
        console.log('Usuario cargado:', user);
      } else {
        console.warn('⚠️ No hay token en localStorage');
      }

      const response = await fetch('/api/productos');
      if (!response.ok) throw new Error('Error al cargar productos');
      productos = await response.json();
      console.log('Productos cargados:', productos);
    } catch (err: any) {
      error = err.message;
      console.error('Error al cargar datos:', err);
    }
  });

  // Calcular total del carrito
  function calcularTotal(): string {
    return carrito
      .reduce((total, item) => total + item.producto.precio * item.cantidad, 0)
      .toFixed(2);
  }

  // Agregar producto al carrito
  function agregarAlCarrito(producto: Producto): void {
    const itemExistente = carrito.find((item) => item.producto._id === producto._id);
    if (itemExistente) {
      itemExistente.cantidad += 1;
    } else {
      carrito = [...carrito, { producto, cantidad: 1 }];
    }
    error = null;
  }

  // Confirmar pedido
  async function confirmarPedido(): Promise<void> {
    if (carrito.length === 0) {
      error = 'El carrito está vacío';
      return;
    }

    const numeroMesaInput = prompt('Ingrese el número de la mesa (ej. 1, 2, 3):');
    if (!numeroMesaInput || isNaN(Number(numeroMesaInput))) {
      error = 'Número de mesa inválido';
      return;
    }

    const numeroMesa = parseInt(numeroMesaInput);
    try {
      // 1. Buscar la mesa por número
      const responseMesa = await fetch(`/api/mesas?numero=${numeroMesa}`);
      if (!responseMesa.ok) {
        throw new Error('Error al buscar la mesa');
      }

      const mesasData: any[] = await responseMesa.json();
      if (mesasData.length === 0) {
        error = `Mesa ${numeroMesa} no encontrada`;
        return;
      }

      const mesa = mesasData[0];
      if (mesa.estado !== 'Libre') {
        error = `La mesa ${numeroMesa} ya está ${mesa.estado.toLowerCase()}`;
        return;
      }

      // 2. Obtener y validar el token
      const token = localStorage.getItem('token');
      console.log('Token usado para crear pedido:', token);
      if (!token) {
        error = 'No estás autenticado o el token no existe';
        return;
      }

      // 3. Crear el pedido
      const response = await fetch('/api/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mesaId: mesa._id,
          productos: carrito.map(item => ({
            productoId: item.producto._id,
            cantidad: item.cantidad
          }))
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Error al confirmar el pedido');
      }

      // 4. Generar factura
      datosFactura = {
        numero: 'F-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
        fecha: new Date().toLocaleDateString(),
        cliente: 'Consumidor Final',
        productos: carrito.map(item => ({
          nombre: item.producto.nombre,
          cantidad: item.cantidad,
          precio: item.producto.precio
        })),
        total: calcularTotal()
      };

      mostrarFactura = true;
      carrito = [];
      error = null;
      console.log('✅ Pedido creado correctamente:', data);

    } catch (err: any) {
      error = err.message;
      console.error('Error al crear pedido:', err);
    }
  }

  // Cerrar factura
  function cerrarFactura(): void {
    mostrarFactura = false;
  }
</script>

<div class="mesero-view" transition:fade>
  <h1>Bienvenido, {user?.nombre || 'Mesero'}</h1>
  {#if error}
    <p class="error" transition:fade>{error}</p>
  {/if}

  <div class="productos-grid">
    {#each productos as producto}
      <button class="producto-card" on:click={() => agregarAlCarrito(producto)}>
        <h2>{producto.nombre}</h2>
        <p>${producto.precio}</p>
      </button>
    {/each}
  </div>

  {#if carrito.length > 0}
    <div class="carrito">
      <h2>Carrito</h2>
      <ul>
        {#each carrito as item}
          <li>
            {item.producto.nombre} x {item.cantidad} = ${(item.producto.precio * item.cantidad).toFixed(2)}
          </li>
        {/each}
      </ul>
      <p><strong>Total: ${calcularTotal()}</strong></p>
      <button class="confirmar-btn" on:click={confirmarPedido}>Confirmar Pedido</button>
    </div>
  {/if}

  {#if mostrarFactura}
    <div class="factura-modal" transition:fade>
      <div class="factura-content">
        <h2>Factura #{datosFactura?.numero}</h2>
        <p>Fecha: {datosFactura?.fecha}</p>
        <p>Cliente: {datosFactura?.cliente}</p>
        <ul>
          {#each datosFactura?.productos || [] as item}
            <li>{item.nombre} x {item.cantidad} = ${(item.cantidad * item.precio).toFixed(2)}</li>
          {/each}
        </ul>
        <p><strong>Total: ${datosFactura?.total}</strong></p>
        <button class="cerrar-btn" on:click={cerrarFactura}>Cerrar</button>
      </div>
    </div>
  {/if}
</div>

<style>
  .mesero-view {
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

  .productos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1.5rem;
  }

  .producto-card {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    padding: 1rem;
    text-align: center;
    transition: transform 0.2s;
    cursor: pointer;
  }

  .producto-card:hover {
    transform: translateY(-5px);
  }

  h2 {
    font-size: 1.2rem;
    margin: 0 0 0.5rem 0;
    color: #c75f00;
  }

  p {
    font-size: 1rem;
    color: #333;
  }

  .carrito {
    margin-top: 2rem;
    background: #fff;
    padding: 1rem;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    text-align: left;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0.5rem 0;
  }

  li {
    margin-bottom: 0.5rem;
  }

  .confirmar-btn {
    background: #5cb85c;
    color: #fff;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-top: 1rem;
  }

  .confirmar-btn:hover {
    background: #4cae4c;
  }

  .factura-modal {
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

  .factura-content {
    background: #fff;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    width: 90%;
    max-width: 400px;
    text-align: left;
  }

  .cerrar-btn {
    background: #c75f00;
    color: #fff;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-top: 1rem;
  }

  .cerrar-btn:hover {
    background: #a54e00;
  }

  .error {
    color: #d9534f;
    background-color: #f8d7da;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    margin-bottom: 1rem;
  }
</style>
