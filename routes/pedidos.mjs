
import { Router } from 'express';
import {
  crearPedido,
  obtenerPedidos,
  obtenerPedidoPorId,
  actualizarEstadoPedido,
  obtenerPedidosPublico,
  obtenerPedidoPorMesa
} from '../controllers/controll-pedidos.mjs';
import { protegerRuta, autorizarRol } from '../middlewares/auth.mjs';

const router = Router();

// Ruta pública para la vista de invitados
router.get('/public', obtenerPedidosPublico);

// Nueva ruta pública para obtener el pedido de una mesa
router.get('/mesa/:mesaId', obtenerPedidoPorMesa);

// Todas las rutas de pedidos requieren autenticación
router.use(protegerRuta);

// Crear un nuevo pedido (solo Meseros)
router.post('/', autorizarRol('Mesero'), crearPedido);

// Obtener todos los pedidos (abierto para todos los roles autenticados, la lógica de filtrado estará en el controlador)
router.get('/', obtenerPedidos);

// Obtener un pedido específico por ID
router.get('/:id', obtenerPedidoPorId);

// Actualizar el estado de un pedido (solo Cocineros/Baristas y Administradores)
router.patch('/:id/estado', autorizarRol('Cocinero/Barista', 'Administrador'), actualizarEstadoPedido);

export default router;
