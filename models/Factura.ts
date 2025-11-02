
import { Schema, model, Document } from 'mongoose';
import { IPedido } from './Pedido';

// Interface para el documento de Factura
export interface IFactura extends Document {
  pedido: IPedido['_id'];
  fecha: Date;
  total: number;
}

const facturaSchema = new Schema<IFactura>({
  pedido: {
    type: Schema.Types.ObjectId,
    ref: 'Pedido',
    required: true
  },
  fecha: {
    type: Date,
    default: Date.now
  },
  total: {
    type: Number,
    required: true
  }
});

export default model<IFactura>('Factura', facturaSchema);
