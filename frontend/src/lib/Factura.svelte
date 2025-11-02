<script lang="ts">
  interface ProductoFactura {
    nombre: string;
    cantidad: number;
    precio: number;
  }

  interface FacturaData {
    numero: string;
    fecha: string;
    cliente: string;
    productos: ProductoFactura[];
    total: number;
  }

  export let factura: FacturaData = {
    numero: 'F-001',
    fecha: new Date().toLocaleDateString(),
    cliente: 'Consumidor Final',
    productos: [
      // Ejemplo de productos
      { nombre: 'Café Americano', cantidad: 2, precio: 3500 },
      { nombre: 'Croissant', cantidad: 1, precio: 2500 }
    ],
    total: 9500
  };

  function imprimir(): void {
    window.print();
  }

  function descargarPDF(): void {
    window.print(); // Para demo, usa print. Para PDF real, usar librería como jsPDF.
  }
</script>

<div class="factura-container">
  <div class="factura-box" id="factura">
    <h2>Cafetería Bar</h2>
    <p><strong>Factura:</strong> {factura.numero}</p>
    <p><strong>Fecha:</strong> {factura.fecha}</p>
    <p><strong>Cliente:</strong> {factura.cliente}</p>
    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th>Cant.</th>
          <th>Precio</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
        {#each factura.productos as p}
          <tr>
            <td>{p.nombre}</td>
            <td>{p.cantidad}</td>
            <td>${p.precio}</td>
            <td>${p.cantidad * p.precio}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    <div class="total">
      <strong>Total: ${factura.total}</strong>
    </div>
    <div class="acciones">
      <button on:click={imprimir}>Imprimir</button>
      <button on:click={descargarPDF}>Descargar PDF</button>
    </div>
  </div>
</div>

<style>
.factura-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}
.factura-box {
  background: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 500px;
}
h2 {
  text-align: center;
  color: #c75f00;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
}
th, td {
  border: 1px solid #eee;
  padding: 0.5rem;
  text-align: center;
}
.total {
  text-align: right;
  font-size: 1.2rem;
  margin-top: 1rem;
}
.acciones {
  display: flex;
  justify-content: space-between;
  margin-top: 1.5rem;
}
.acciones button {
  background: #c75f00;
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s;
}
.acciones button:hover {
  background: #a54e00;
}
</style>
