
import { Router } from 'express';
import {
  crearProducto,
  obtenerProductos,
  obtenerProductoPorId,
  actualizarProducto,
  eliminarProducto
} from '../controllers/controll-productos.mjs';
import { protegerRuta, autorizarRol } from '../middlewares/auth.mjs';

const router = Router();

// Rutas protegidas para Administrador
router.post('/', [protegerRuta, autorizarRol('Administrador')], crearProducto);
router.put('/:id', [protegerRuta, autorizarRol('Administrador')], actualizarProducto);
router.delete('/:id', [protegerRuta, autorizarRol('Administrador')], eliminarProducto);

// Ruta pública para obtener todos los productos (menú)
router.get('/', obtenerProductos);

// Ruta pública para obtener un producto específico por ID
router.get('/:id', obtenerProductoPorId);

export default router;
