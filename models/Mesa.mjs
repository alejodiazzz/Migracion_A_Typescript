import { Schema, model } from 'mongoose';

const mesaSchema = new Schema({
  numeroMesa: {
    type: Number,
    required: true,
    unique: true,
    min: 1
  },
  estado: {
    type: String,
    required: true,
    enum: {
      values: ['Libre', 'Ocupada', 'Reservada'],
      message: 'El estado debe ser "Libre", "Ocupada" o "Reservada"'
    },
    default: 'Libre'
  },
  capacidad: {
    type: Number,
    min: 1,
    default: 4
  },
  pedidoId: {
    type: Schema.Types.ObjectId,
    ref: 'Pedido',
    default: null
  }
}, {
  timestamps: true
});

export default model('Mesa', mesaSchema);