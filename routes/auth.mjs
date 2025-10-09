
import { Router } from 'express';
import { register, login } from '../controllers/controll-auth.mjs';

const router = Router();

// Registrar un nuevo usuario
// POST /api/auth/register
router.post('/register', register);

// Iniciar sesión
// POST /api/auth/login
router.post('/login', login);

export default router;
