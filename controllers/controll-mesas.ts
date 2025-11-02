
import { Request, Response } from 'express';
import Mesa, { IMesa } from '../models/Mesa';
import Pedido from '../models/Pedido';

// Crear una nueva mesa
export const crearMesa = async (req: Request, res: Response) => {
  try {
    const { numeroMesa, estado, capacidad, pedidoId } = req.body;
    const nuevaMesa: IMesa = new Mesa({
      numeroMesa,
      estado: estado || 'Libre',
      capacidad,
      pedidoId
    });
    const mesaGuardada = await nuevaMesa.save();
    res.status(201).json(mesaGuardada);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

// Obtener todas las mesas con detalles de pedidos
export const obtenerMesas = async (req: Request, res: Response) => {
  try {
    const { numero } = req.query;
    let query = {};
    if (numero) {
      query = { numeroMesa: parseInt(numero as string) };
    }
    const mesas: IMesa[] = await Mesa.find(query).populate('pedidoId', 'estado productos total');
    res.status(200).json(mesas);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Obtener una mesa por ID con su pedido
export const obtenerMesaPorId = async (req: Request, res: Response) => {
  try {
    const mesa: IMesa | null = await Mesa.findById(req.params.id).populate('pedidoId', 'estado productos total');
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });
    res.status(200).json(mesa);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Actualizar una mesa por ID (sincronizando con el pedido)
export const actualizarMesa = async (req: Request, res: Response) => {
  try {
    const { estado, capacidad, pedidoId } = req.body;
    const mesa: IMesa | null = await Mesa.findById(req.params.id);
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });

    // Si el estado cambia a 'Libre' y hay un pedido, marcarlo como 'Pagado'
    if (estado === 'Libre' && mesa.pedidoId) {
      await Pedido.findByIdAndUpdate(mesa.pedidoId, { estado: 'Pagado' });
    }

    const mesaActualizada: IMesa | null = await Mesa.findByIdAndUpdate(
      req.params.id,
      { estado, capacidad, pedidoId },
      { new: true, runValidators: true }
    );
    res.status(200).json(mesaActualizada);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

// Eliminar una mesa por ID
export const eliminarMesa = async (req: Request, res: Response) => {
  try {
    const mesa: IMesa | null = await Mesa.findById(req.params.id);
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });

    if (mesa.pedidoId) {
      await Pedido.findByIdAndUpdate(mesa.pedidoId, { estado: 'Pagado' }); // Marcar como pagado
    }

    await Mesa.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Mesa eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// Obtener estado de una mesa con su pedido
export const obtenerEstadoMesaConPedido = async (req: Request, res: Response) => {
  try {
    const mesa: IMesa | null = await Mesa.findById(req.params.id).populate('pedidoId', 'estado productos total');
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });

    let pedidoInfo: any = { estado: 'Sin pedido', productos: [], total: 0 };
    if (mesa.pedidoId) {
      const pedido = await Pedido.findById(mesa.pedidoId).select('estado productos total');
      pedidoInfo = pedido || pedidoInfo;
    }

    const response = {
      numeroMesa: mesa.numeroMesa,
      estado: mesa.estado,
      capacidad: mesa.capacidad,
      pedido: pedidoInfo
    };
    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};