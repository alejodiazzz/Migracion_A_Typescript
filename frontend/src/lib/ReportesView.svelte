<script lang="ts">
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';

  interface ReportData {
    _id: string;
    totalVentas: number;
    numeroPedidos: number;
  }

  let reportData: ReportData[] = [];
  let error: string | null = null;
  let isLoading: boolean = false;

  onMount(async () => {
    isLoading = true;
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No se encontró el token de autenticación. Por favor, inicia sesión.');
      }

      const res = await fetch('/api/reportes/ventas', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const errorData: { message: string } = await res.json();
        throw new Error(errorData.message || 'Error al cargar el reporte');
      }

      const data: { data: ReportData[] } = await res.json();
      reportData = data.data;
    } catch (err: any) {
      error = err.message;
      console.error('Error al cargar reportes:', err);
    } finally {
      isLoading = false;
    }
  });
</script>

<div class="reportes-view" transition:fade>
  <h2>Reporte de Ventas por Día</h2>

  {#if isLoading}
    <p>Cargando reportes...</p>
  {:else if error}
    <div class="error">{error}</div>
  {:else if reportData.length === 0}
    <p>No hay datos de ventas para mostrar.</p>
  {:else}
    <table class="reportes-table">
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

<style>
  .reportes-view {
    padding: 1.5rem;
    max-width: 900px;
    margin: 0 auto;
  }

  h2 {
    color: #3d3d3d;
    font-size: 2rem;
    margin-bottom: 1.5rem;
    text-align: center;
  }

  .reportes-table {
    width: 100%;
    border-collapse: collapse;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }

  th, td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid #eee;
  }

  th {
    background: #f8f9fa;
    color: #c75f00;
  }

  .error {
    color: #d9534f;
    background-color: #f8d7da;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    margin-bottom: 1rem;
    text-align: center;
  }
</style>