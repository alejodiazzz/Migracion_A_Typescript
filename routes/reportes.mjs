import { Router } from 'express';
import { getVentasReport } from '../controllers/controll-reportes.mjs';
import { protegerRuta, autorizarRol } from '../middlewares/auth.mjs';

const router = Router();

// Ruta protegida para que solo el Administrador pueda ver los reportes
router.get('/ventas', [protegerRuta, autorizarRol('Administrador')], getVentasReport);

export default router;
