import Mesa from '../models/Mesa.mjs';
import Pedido from '../models/Pedido.mjs';

// Crear una nueva mesa
export const crearMesa = async (req, res) => {
  try {
    const { numeroMesa, estado, capacidad, pedidoId } = req.body;
    const nuevaMesa = new Mesa({
      numeroMesa,
      estado: estado || 'Libre',
      capacidad,
      pedidoId
    });
    const mesaGuardada = await nuevaMesa.save();
    res.status(201).json(mesaGuardada);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Obtener todas las mesas con detalles de pedidos
export const obtenerMesas = async (req, res) => {
  try {
    const { numero } = req.query; // Soporte para query por número
    let query = {};
    if (numero) {
      query.numeroMesa = parseInt(numero);
    }
    const mesas = await Mesa.find(query).populate('pedidoId', 'estado productos total');
    res.status(200).json(mesas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener una mesa por ID con su pedido
export const obtenerMesaPorId = async (req, res) => {
  try {
    const mesa = await Mesa.findById(req.params.id).populate('pedidoId', 'estado productos total');
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });
    res.status(200).json(mesa);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Actualizar una mesa por ID (sincronizando con el pedido)
export const actualizarMesa = async (req, res) => {
  try {
    const { estado, capacidad, pedidoId } = req.body;
    const mesa = await Mesa.findById(req.params.id);
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });

    // Si el estado cambia a 'Libre' y hay un pedido, marcarlo como 'Pagado'
    if (estado === 'Libre' && mesa.pedidoId) {
      await Pedido.findByIdAndUpdate(mesa.pedidoId, { estado: 'Pagado' });
    }

    const mesaActualizada = await Mesa.findByIdAndUpdate(
      req.params.id,
      { estado, capacidad, pedidoId },
      { new: true, runValidators: true }
    );
    res.status(200).json(mesaActualizada);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Eliminar una mesa por ID
export const eliminarMesa = async (req, res) => {
  try {
    const mesa = await Mesa.findById(req.params.id);
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });

    if (mesa.pedidoId) {
      await Pedido.findByIdAndUpdate(mesa.pedidoId, { estado: 'Pagado' }); // Marcar como pagado
    }

    const mesaEliminada = await Mesa.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Mesa eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener estado de una mesa con su pedido
export const obtenerEstadoMesaConPedido = async (req, res) => {
  try {
    const mesa = await Mesa.findById(req.params.id).populate('pedidoId', 'estado productos total');
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });

    let pedidoInfo = { estado: 'Sin pedido', productos: [], total: 0 };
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
    res.status(500).json({ message: error.message });
  }
};