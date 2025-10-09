
import { Schema, model } from 'mongoose';

const facturaSchema = new Schema({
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

export default model('Factura', facturaSchema);
