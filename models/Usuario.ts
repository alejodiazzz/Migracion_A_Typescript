
import { Schema, model, Document } from 'mongoose';

// Interface para el documento de Usuario
export interface IUsuario extends Document {
  nombre: string;
  email: string;
  contrasena: string;
  rol: 'Mesero' | 'Cocinero/Barista' | 'Administrador';
}

const usuarioSchema = new Schema<IUsuario>({
  nombre: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  contrasena: {
    type: String,
    required: true
  },
  rol: {
    type: String,
    required: true,
    enum: ['Mesero', 'Cocinero/Barista', 'Administrador']
  }
});

export default model<IUsuario>('Usuario', usuarioSchema);
