
import { Schema, model } from 'mongoose';

const usuarioSchema = new Schema({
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

export default model('Usuario', usuarioSchema);
