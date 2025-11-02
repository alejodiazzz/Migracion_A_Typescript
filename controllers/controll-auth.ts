
import { Request, Response } from 'express';
import Usuario, { IUsuario } from '../models/Usuario';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import 'dotenv/config';

// Registrar un nuevo usuario
export const register = async (req: Request, res: Response) => {
  const { nombre, email, contrasena, rol } = req.body;

  try {
    // Verificar si el usuario ya existe
    let usuario = await Usuario.findOne({ email });
    if (usuario) {
      return res.status(400).json({ message: 'El correo electrónico ya está registrado' });
    }

    // Crear nuevo usuario
    usuario = new Usuario({ nombre, email, contrasena, rol });

    // Hashear la contraseña
    const salt = await bcrypt.genSalt(10);
    usuario.contrasena = await bcrypt.hash(contrasena, salt);

    // Guardar usuario en la BD
    await usuario.save();

    res.status(201).json({ message: 'Usuario registrado exitosamente' });

  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor', error: (error as Error).message });
  }
};

// Iniciar sesión
export const login = async (req: Request, res: Response) => {
  const { email, contrasena } = req.body;
  if (!email || !contrasena) {
    console.log('[AUTH] Error: Faltan email o contraseña en la solicitud.', { email, contrasena });
    return res.status(400).json({ message: 'Faltan email o contraseña' });
}
  console.log('\n[AUTH] Intento de login recibido para:', email);

  try {
    // Verificar si el usuario existe
    const usuario: IUsuario | null = await Usuario.findOne({ email });
    if (!usuario) {
      console.log('[AUTH] Error: Usuario no encontrado.');
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    // Comparar contraseñas
    const esMatch = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!esMatch) {
      console.log('[AUTH] Error: Contraseña no coincide.');
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    console.log('[AUTH] Éxito: Usuario y contraseña correctos. Creando token...');
    // Crear y firmar el JWT
    const payload = {
      usuario: {
        id: usuario.id,
        rol: usuario.rol
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET as string,
      { expiresIn: '1h' }, // El token expira en 1 hora
      (error: Error | null, token?: string) => {
        if (error) throw error;
        res.json({ token });
      }
    );

  } catch (error) {
    console.log('[AUTH] Error: Ha ocurrido una excepción en el servidor.', error);
    res.status(500).json({ message: 'Error en el servidor', error: (error as Error).message });
  }
};
