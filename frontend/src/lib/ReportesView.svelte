<script>
  import { onMount } from 'svelte';

  let reportData = [];
  let error = null;

  onMount(async () => {
    try {
      // NOTA: Se necesita un token de autenticación para esta solicitud.
      // Asumiremos que el token se almacena en localStorage.
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No se encontró el token de autenticación.');
      }

      const res = await fetch('/api/reportes/ventas', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Error al cargar el reporte');
      }

      const data = await res.json();
      reportData = data.data;
    } catch (err) {
      error = err.message;
    }
  });
</script>

<div class="container mt-4">
  <h2>Reporte de Ventas por Día</h2>

  {#if error}
    <div class="alert alert-danger">{error}</div>
  {:else if reportData.length === 0}
    <p>No hay datos de ventas para mostrar.</p>
  {:else}
    <table class="table table-striped">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Pedidos Realizados</th>
          <th>Total Ventas</th>
        </tr>
      </thead>
      <tbody>
        {#each reportData as report}
          <tr>
            <td>{report._id}</td>
            <td>{report.numeroPedidos}</td>
            <td>${report.totalVentas.toFixed(2)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}
</div>
