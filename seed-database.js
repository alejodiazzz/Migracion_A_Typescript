import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import Usuario from './models/Usuario.mjs';
import Producto from './models/Producto.mjs';
import Mesa from './models/Mesa.mjs';
import Pedido from './models/Pedido.mjs';
import Factura from './models/Factura.mjs';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cafeteria'; // Cambiado a MONGODB_URI
console.log('MONGO_URI utilizada:', MONGO_URI); // Log para depurar

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true }); // Opciones añadidas
    console.log('Conectado a MongoDB para seeding...');

    // Opcional: Eliminar datos existentes para empezar desde cero
    await Promise.all([
      Usuario.deleteMany({}),
      Producto.deleteMany({}),
      Mesa.deleteMany({}),
      Pedido.deleteMany({}),
      Factura.deleteMany({})
    ]);
    console.log('Datos existentes eliminados.');

    // Crear usuarios
    const usuariosData = [
      {
        nombre: 'Admin Cafetería',
        email: 'admin@cafeteria.com',
        contrasena: 'admin123',
        rol: 'Administrador'
      },
      {
        nombre: 'Juan Mesero',
        email: 'juan@cafeteria.com',
        contrasena: 'juan123',
        rol: 'Mesero'
      },
      {
        nombre: 'Ana Barista',
        email: 'ana@cafeteria.com',
        contrasena: 'ana123',
        rol: 'Cocinero/Barista'
      }
    ];

    const usuarios = [];
    for (const userData of usuariosData) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.contrasena, salt);
      const usuario = new Usuario({
        ...userData,
        contrasena: hashedPassword
      });
      await usuario.save();
      usuarios.push(usuario);
      console.log(`Usuario creado: ${userData.email}`);
    }

    // Crear productos
    const productosData = [
      { nombre: 'Café Americano', precio: 2500, categoria: 'Bebidas', stock: 100 },
      { nombre: 'Croissant', precio: 3500, categoria: 'Repostería', stock: 50 },
      { nombre: 'Jugo Natural', precio: 4000, categoria: 'Bebidas', stock: 80 },
      { nombre: 'Sándwich de Pollo', precio: 6000, categoria: 'Comidas', stock: 30 }
    ];

    const productos = [];
    for (const prodData of productosData) {
      const producto = new Producto(prodData);
      await producto.save();
      productos.push(producto);
      console.log(`Producto creado: ${prodData.nombre}`);
    }

    // Crear mesas
    const mesasData = [
      { numeroMesa: 1, estado: 'Libre' },
      { numeroMesa: 2, estado: 'Ocupada' },
      { numeroMesa: 3, estado: 'Reservada' }
    ];

    const mesas = [];
    for (const mesaData of mesasData) {
      const mesa = new Mesa(mesaData);
      await mesa.save();
      mesas.push(mesa);
      console.log(`Mesa creada: ${mesaData.numeroMesa}`);
    }

    // Crear pedidos
    const pedidosData = [
      {
        mesa: mesas[0]._id,
        mesero: usuarios[1]._id,
        productos: [
          { producto: productos[0]._id, cantidad: 2 },
          { producto: productos[1]._id, cantidad: 1 }
        ],
        total: 2 * 2500 + 1 * 3500,
        estado: 'En preparación'
      },
      {
        mesa: mesas[1]._id,
        mesero: usuarios[1]._id,
        productos: [
          { producto: productos[2]._id, cantidad: 1 },
          { producto: productos[3]._id, cantidad: 1 }
        ],
        total: 4000 + 6000,
        estado: 'Listo'
      }
    ];

    const pedidos = [];
    for (const pedidoData of pedidosData) {
      const pedido = new Pedido(pedidoData);
      await pedido.save();
      pedidos.push(pedido);
      console.log(`Pedido creado para mesa ${pedidoData.mesa}`);
    }

    // Crear facturas
    const facturasData = [
      {
        pedido: pedidos[0]._id,
        total: pedidos[0].total
      },
      {
        pedido: pedidos[1]._id,
        total: pedidos[1].total
      }
    ];

    for (const facturaData of facturasData) {
      const factura = new Factura(facturaData);
      await factura.save();
      console.log(`Factura creada para pedido ${facturaData.pedido}`);
    }

    console.log('Seeding completado.');
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error en seeding:', error);
    process.exit(1);
  }
}

seedDatabase();