
import { Schema, model } from 'mongoose';

const mesaSchema = new Schema({
  numeroMesa: {
    type: Number,
    required: true,
    unique: true
  },
  estado: {
    type: String,
    required: true,
    enum: ['Libre', 'Ocupada', 'Reservada'],
    default: 'Libre'
  }
});

export default model('Mesa', mesaSchema);
