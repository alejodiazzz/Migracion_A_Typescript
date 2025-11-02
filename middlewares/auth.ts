
import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import 'dotenv/config';
import { AuthRequest } from '../controllers/interfaces';

export const protegerRuta = (req: AuthRequest, res: Response, next: NextFunction) => {
  // Obtener el token del header Authorization
  const authHeader = req.header('Authorization');

  // Verificar si no hay header
  if (!authHeader) {
    return res.status(401).json({ message: 'No hay token, permiso no válido' });
  }

  // El formato esperado es: "Bearer <token>"
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Formato de token incorrecto' });
  }

  // Validar el token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { usuario: any };
    req.usuario = decoded.usuario;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token no es válido' });
  }
};

// Middleware para verificar roles
export const autorizarRol = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({ message: 'No tienes permiso para realizar esta acción' });
    }
    next();
  };
};

