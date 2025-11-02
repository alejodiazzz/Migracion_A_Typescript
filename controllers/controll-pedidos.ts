
import { Response } from 'express';
import Pedido, { IPedido } from '../models/Pedido';
import Producto, { IProducto } from '../models/Producto';
import Mesa from '../models/Mesa';
import Factura from '../models/Factura';
import { AuthRequest } from './interfaces';

// Crear un nuevo pedido
export const crearPedido = async (req: AuthRequest, res: Response) => {
  const { mesaId, productos: productosPedido } = req.body; // productos: [{ productoId, cantidad }]
  const meseroId = req.usuario?._id;

  try {
    // 1. Calcular el total y verificar stock
    let total = 0;
    const productosCompletos = [];

    for (const item of productosPedido) {
      const productoDB: IProducto | null = await Producto.findById(item.productoId);
      if (!productoDB) {
        return res.status(404).json({ message: `Producto con id ${item.productoId} no encontrado` });
      }
      if (productoDB.stock < item.cantidad) {
        return res.status(400).json({ message: `Stock insuficiente para ${productoDB.nombre}` });
      }
      total += productoDB.precio * item.cantidad;
      productosCompletos.push({ producto: item.productoId, cantidad: item.cantidad });
    }

    // 2. Crear el pedido
    const nuevoPedido: IPedido = new Pedido({
      mesa: mesaId,
      mesero: meseroId,
      productos: productosCompletos,
      total
    });

    // 3. Actualizar estado de la mesa a 'Ocupada'
    await Mesa.findByIdAndUpdate(mesaId, { estado: 'Ocupada' });

    // 4. Guardar el pedido
    const pedidoGuardado = await nuevoPedido.save();

    res.status(201).json(pedidoGuardado);

  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor', error: (error as Error).message });
  }
};

// Obtener todos los pedidos (con lógica de roles)
export const obtenerPedidos = async (req: AuthRequest, res: Response) => {
  try {
    const rol = req.usuario?.rol;
    let query = {};

    if (rol === 'Cocinero/Barista') {
      query = { estado: 'En preparación' };
    } else if (rol === 'Mesero') {
      query = { mesero: req.usuario?._id };
    }
    // Administrador puede ver todo (query vacía)

    const pedidos: IPedido[] = await Pedido.find(query).populate('mesa').populate('mesero', 'nombre').populate('productos.producto', 'nombre precio');
    res.status(200).json(pedidos);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Obtener un pedido por ID
export const obtenerPedidoPorId = async (req: AuthRequest, res: Response) => {
  try {
    const pedido: IPedido | null = await Pedido.findById(req.params.id).populate('mesa').populate('mesero', 'nombre').populate('productos.producto', 'nombre precio');
    if (!pedido) return res.status(404).json({ message: 'Pedido no encontrado' });
    res.status(200).json(pedido);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Actualizar el estado de un pedido
export const actualizarEstadoPedido = async (req: AuthRequest, res: Response) => {
  const { estado } = req.body;

  try {
    const pedido: IPedido | null = await Pedido.findById(req.params.id);
    if (!pedido) return res.status(404).json({ message: 'Pedido no encontrado' });

    pedido.estado = estado;
    await pedido.save();

    // Si el pedido se paga, liberar la mesa y crear la factura
    if (estado === 'Pagado') {
      await Mesa.findByIdAndUpdate(pedido.mesa, { estado: 'Libre' });
      
      // Crear la factura
      const nuevaFactura = new Factura({
        pedido: pedido._id,
        total: pedido.total
      });
      await nuevaFactura.save();
    }

    res.status(200).json(pedido);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Obtener todos los pedidos para la vista pública (invitados)
export const obtenerPedidosPublico = async (req: AuthRequest, res: Response) => {
  try {
    const pedidos: IPedido[] = await Pedido.find({ estado: { $in: ['En preparación', 'Servido'] } })
      .populate('mesa', 'numero') // Solo necesitamos el número de la mesa
      .select('mesa estado'); // Seleccionar solo los campos necesarios

    res.status(200).json(pedidos);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los pedidos para la vista pública', error: (error as Error).message });
  }
};

// Obtener el pedido activo de una mesa específica
export const obtenerPedidoPorMesa = async (req: AuthRequest, res: Response) => {
  try {
    const { mesaId } = req.params;
    const pedido: IPedido | null = await Pedido.findOne({
      mesa: mesaId,
      estado: { $ne: 'Pagado' } // $ne stands for 'not equal'
    }).select('estado productos.cantidad'); // Solo devolver el estado y la cantidad de productos

    if (!pedido) {
      // No es un error, simplemente no hay pedido activo para esa mesa
      return res.status(200).json({ message: 'No hay pedido activo para esta mesa.' });
    }

    res.status(200).json(pedido);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener el pedido de la mesa', error: (error as Error).message });
  }
};