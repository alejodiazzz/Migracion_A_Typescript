
import { Router } from 'express';
import {
  crearMesa,
  obtenerMesas,
  obtenerMesaPorId,
  actualizarMesa,
  eliminarMesa
} from '../controllers/controll-mesas.mjs';

const router = Router();

// Crear una nueva mesa
router.post('/', crearMesa);

// Obtener todas las mesas
router.get('/', obtenerMesas);

// Obtener una mesa por ID
router.get('/:id', obtenerMesaPorId);

// Actualizar una mesa por ID
router.put('/:id', actualizarMesa);

// Eliminar una mesa por ID
router.delete('/:id', eliminarMesa);

export default router;
