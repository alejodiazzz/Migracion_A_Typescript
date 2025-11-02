<script lang="ts">
  import { onMount } from 'svelte';

  interface Producto {
    _id: string | null;
    nombre: string;
    precio: number;
    categoria: string;
    stock: number;
  }

  let productos: Producto[] = [];
  let error: string | null = null;
  let showForm: boolean = false;
  let isEditing: boolean = false;
  let currentProduct: Producto = { _id: null, nombre: '', precio: 0, categoria: '', stock: 0 };

  const token: string | null = localStorage.getItem('token');

  async function fetchProducts(): Promise<void> {
    try {
      const response = await fetch('/api/productos');
      if (!response.ok) throw new Error('No se pudo cargar la lista de productos');
      productos = await response.json();
    } catch (err: any) {
      error = err.message;
    }
  }

  function showAddForm(): void {
    isEditing = false;
    currentProduct = { _id: null, nombre: '', precio: 0, categoria: '', stock: 0 };
    showForm = true;
  }

  function showEditForm(product: Producto): void {
    isEditing = true;
    currentProduct = { ...product };
    showForm = true;
  }

  function cancelForm(): void {
    showForm = false;
  }

  async function handleSubmit(): Promise<void> {
    error = null;
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing ? `/api/productos/${currentProduct._id}` : '/api/productos';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(currentProduct),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al guardar el producto');
      }

      await fetchProducts(); // Recargar la lista
      showForm = false;
    } catch (err: any) {
      error = err.message;
    }
  }

  async function handleDelete(productId: string): Promise<void> {
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) return;
    error = null;
    try {
      const response = await fetch(`/api/productos/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al eliminar el producto');
      }

      productos = productos.filter(p => p._id !== productId);
    } catch (err: any) {
      error = err.message;
    }
  }

  onMount(fetchProducts);
</script>

<div class="product-manager">
  <h2>Gestión de Productos</h2>

  {#if error}
    <button class="alert alert-danger" on:click={() => error = null}>{error}</button>
  {/if}

  {#if showForm}
    <div class="form-container card p-3 mb-4">
      <h4>{isEditing ? 'Editar' : 'Añadir'} Producto</h4>
      <form on:submit|preventDefault={handleSubmit}>
        <div class="mb-2">
          <label for="nombre">Nombre</label>
          <input type="text" id="nombre" class="form-control" bind:value={currentProduct.nombre} required>
        </div>
        <div class="mb-2">
          <label for="precio">Precio</label>
          <input type="number" id="precio" class="form-control" bind:value={currentProduct.precio} required>
        </div>
        <div class="mb-2">
          <label for="categoria">Categoría</label>
          <input type="text" id="categoria" class="form-control" bind:value={currentProduct.categoria} required>
        </div>
        <div class="mb-2">
          <label for="stock">Stock</label>
          <input type="number" id="stock" class="form-control" bind:value={currentProduct.stock} required>
        </div>
        <button type="submit" class="btn btn-success">Guardar</button>
        <button type="button" class="btn btn-secondary" on:click={cancelForm}>Cancelar</button>
      </form>
    </div>
  {:else}
    <div class="mb-3">
      <button class="btn btn-primary" on:click={showAddForm}>+ Añadir Producto</button>
    </div>
  {/if}

  <table class="table table-hover">
    <thead>
      <tr>
        <th>Nombre</th>
        <th>Precio</th>
        <th>Categoría</th>
        <th>Stock</th>
        <th>Acciones</th>
      </tr>
    </thead>
    <tbody>
      {#each productos as producto (producto._id)}
        <tr>
          <td>{producto.nombre}</td>
          <td>${producto.precio.toFixed(2)}</td>
          <td>{producto.categoria}</td>
          <td>{producto.stock}</td>
          <td>
            <button class="btn btn-sm btn-secondary" on:click={() => showEditForm(producto)}>Editar</button>
            <button class="btn btn-sm btn-danger" on:click={() => handleDelete(producto._id as string)}>Eliminar</button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .product-manager { padding: 1rem; }
  .btn-danger, .btn-secondary { margin-left: 0.5rem; }
  .form-container { background-color: #f8f9fa; }
</style>
