
import { Schema, model, Document } from 'mongoose';

// Interface para el documento de Producto
export interface IProducto extends Document {
  nombre: string;
  precio: number;
  categoria: string;
  stock: number;
}

const productoSchema = new Schema<IProducto>({
  nombre: {
    type: String,
    required: true
  },
  precio: {
    type: Number,
    required: true
  },
  categoria: {
    type: String,
    required: true
  },
  stock: {
    type: Number,
    required: true,
    default: 0
  }
});

export default model<IProducto>('Producto', productoSchema);
