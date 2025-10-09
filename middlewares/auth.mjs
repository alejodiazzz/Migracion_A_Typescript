import jwt from 'jsonwebtoken';
import 'dotenv/config';

export const protegerRuta = (req, res, next) => {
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
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded.usuario;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token no es válido' });
  }
};

// Middleware para verificar roles
export const autorizarRol = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ message: 'No tienes permiso para realizar esta acción' });
    }
    next();
  };
};
