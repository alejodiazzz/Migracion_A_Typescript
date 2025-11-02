
import { Router } from 'express';
import {
  crearMesa,
  obtenerMesas,
  obtenerMesaPorId,
  actualizarMesa,
  eliminarMesa
} from '../controllers/controll-mesas';
import { protegerRuta, autorizarRol } from '../middlewares/auth';

const router = Router();

// Rutas públicas
router.get('/', obtenerMesas);
router.get('/:id', obtenerMesaPorId);

// Rutas protegidas para administradores
router.post('/', protegerRuta, autorizarRol('Administrador'), crearMesa);
router.put('/:id', protegerRuta, autorizarRol('Administrador'), actualizarMesa);
router.delete('/:id', protegerRuta, autorizarRol('Administrador'), eliminarMesa);

export default router;
