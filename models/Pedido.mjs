
import { Schema, model } from 'mongoose';

const pedidoSchema = new Schema({
  mesa: {
    type: Schema.Types.ObjectId,
    ref: 'Mesa',
    required: true
  },
  mesero: {
    type: Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  productos: [{
    producto: {
      type: Schema.Types.ObjectId,
      ref: 'Producto',
      required: true
    },
    cantidad: {
      type: Number,
      required: true
    }
  }],
  total: {
    type: Number,
    required: true
  },
  estado: {
    type: String,
    required: true,
    enum: ['En preparación', 'Listo', 'Entregado', 'Pagado'],
    default: 'En preparación'
  },
  fecha: {
    type: Date,
    default: Date.now
  }
});

export default model('Pedido', pedidoSchema);
