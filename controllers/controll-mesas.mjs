
import Mesa from '../models/Mesa.mjs';

// Crear una nueva mesa
export const crearMesa = async (req, res) => {
  try {
    const nuevaMesa = new Mesa(req.body);
    const mesaGuardada = await nuevaMesa.save();
    res.status(201).json(mesaGuardada);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Obtener todas las mesas
export const obtenerMesas = async (req, res) => {
  try {
    const mesas = await Mesa.find();
    res.status(200).json(mesas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener una mesa por ID
export const obtenerMesaPorId = async (req, res) => {
  try {
    const mesa = await Mesa.findById(req.params.id);
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada' });
    res.status(200).json(mesa);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Actualizar una mesa por ID
export const actualizarMesa = async (req, res) => {
  try {
    const mesaActualizada = await Mesa.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!mesaActualizada) return res.status(404).json({ message: 'Mesa no encontrada' });
    res.status(200).json(mesaActualizada);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Eliminar una mesa por ID
export const eliminarMesa = async (req, res) => {
  try {
    const mesaEliminada = await Mesa.findByIdAndDelete(req.params.id);
    if (!mesaEliminada) return res.status(404).json({ message: 'Mesa no encontrada' });
    res.status(200).json({ message: 'Mesa eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
