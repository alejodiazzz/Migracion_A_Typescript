


import { Request, Response } from 'express';

import Producto, { IProducto } from '../models/Producto';



// Crear un nuevo producto

export const crearProducto = async (req: Request, res: Response) => {

  try {

    const nuevoProducto: IProducto = new Producto(req.body);

    const productoGuardado = await nuevoProducto.save();

    res.status(201).json(productoGuardado);

  } catch (error) {

    res.status(400).json({ message: (error as Error).message });

  }

};



// Obtener todos los productos

export const obtenerProductos = async (req: Request, res: Response) => {

  try {

    const productos: IProducto[] = await Producto.find();

    res.status(200).json(productos);

  } catch (error) {

    res.status(500).json({ message: (error as Error).message });

  }

};



// Obtener un producto por ID

export const obtenerProductoPorId = async (req: Request, res: Response) => {

  try {

    const producto: IProducto | null = await Producto.findById(req.params.id);

    if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });

    res.status(200).json(producto);

  } catch (error) {

    res.status(500).json({ message: (error as Error).message });

  }

};



// Actualizar un producto por ID

export const actualizarProducto = async (req: Request, res: Response) => {

  try {

    const productoActualizado: IProducto | null = await Producto.findByIdAndUpdate(req.params.id, req.body, { new: true });

    if (!productoActualizado) return res.status(404).json({ message: 'Producto no encontrado' });

    res.status(200).json(productoActualizado);

  } catch (error) {

    res.status(400).json({ message: (error as Error).message });

  }

};



// Eliminar un producto por ID

export const eliminarProducto = async (req: Request, res: Response) => {

  try {

    const productoEliminado: IProducto | null = await Producto.findByIdAndDelete(req.params.id);

    if (!productoEliminado) return res.status(404).json({ message: 'Producto no encontrado' });

    res.status(200).json({ message: 'Producto eliminado correctamente' });

  } catch (error) {

    res.status(500).json({ message: (error as Error).message });

  }

};


