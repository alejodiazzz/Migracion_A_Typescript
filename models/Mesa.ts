import { Schema, model, Document } from 'mongoose';
import { IPedido } from './Pedido';

// Interface para el documento de Mesa
export interface IMesa extends Document {
  numeroMesa: number;
  estado: 'Libre' | 'Ocupada' | 'Reservada';
  capacidad: number;
  pedidoId?: IPedido['_id'] | null;
}

const mesaSchema = new Schema<IMesa>({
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

export default model<IMesa>('Mesa', mesaSchema);