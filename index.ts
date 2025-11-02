
import express from 'express';
import 'dotenv/config';
import connectDB from './drivers/connect-db';

connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

import authRoutes from './routes/auth';
import mesasRoutes from './routes/mesas';
import productosRoutes from './routes/productos';
import pedidosRoutes from './routes/pedidos';
import reportesRoutes from './routes/reportes';

app.get('/', (req, res) => {
  res.send('API de Cafetería funcionando!');
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/mesas', mesasRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/reportes', reportesRoutes);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
