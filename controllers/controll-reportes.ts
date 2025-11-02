
import { Request, Response } from 'express';
import Factura, { IFactura } from '../models/Factura';

// @desc    Obtener reporte de ventas agrupado por día
// @route   GET /api/reportes/ventas
// @access  Private (Admin)
export const getVentasReport = async (req: Request, res: Response) => {
  try {
    const ventasPorDia: any[] = await Factura.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$fecha' } },
          totalVentas: { $sum: '$total' },
          numeroPedidos: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 } // Ordenar por fecha
      }
    ]);

    res.json({
      success: true,
      message: 'Reporte de ventas diario generado exitosamente',
      data: ventasPorDia
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al generar el reporte de ventas', error: (error as Error).message });
  }
};


