
import { Schema, model, Document } from 'mongoose';
import { IUsuario } from './Usuario';
import { IMesa } from './Mesa';
import { IProducto } from './Producto';

// Interface para el subdocumento de Producto en un Pedido
export interface IProductoPedido {
  producto: IProducto['_id'];
  cantidad: number;
}

// Interface para el documento de Pedido
export interface IPedido extends Document {
  mesa: IMesa['_id'];
  mesero: IUsuario['_id'];
  productos: IProductoPedido[];
  total: number;
  estado: 'En preparación' | 'Listo' | 'Entregado' | 'Pagado';
  fecha: Date;
}

const pedidoSchema = new Schema<IPedido>({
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

export default model<IPedido>('Pedido', pedidoSchema);
