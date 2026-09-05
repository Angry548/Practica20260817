const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); // <--- 1. Importar cors

const app = express();
app.use(cors()); // <--- 2. Permitir peticiones desde cualquier origen (React)
app.use(express.json());

// 1. CONEXIÓN A MONGOOSE
mongoose.connect('mongodb://127.0.0.1:27017/practica20260905')
  .then(() => console.log('Conectado exitosamente a MongoDB'))
  .catch(err => console.error('Error de conexión a MongoDB:', err));

// 2. DEFINICIÓN DEL MODELO (Esquema del Equipo)
const Equipo = mongoose.model('Equipo', new mongoose.Schema({
  nombre: { type: String, required: true },
  tipo: { type: String, required: true }, 
  marca: { type: String, required: true },
  serie: { type: String, required: true, unique: true },
  estado: { type: String, enum: ['Asignado', 'Stock', 'Mantenimiento'], default: 'Stock' },
  fechaIngreso: { type: Date, default: Date.now }
}));

// 3. CREAR (Guardar un nuevo equipo)
app.post('/equipos', async (req, res) => {
  try {
    const nuevoEquipo = new Equipo(req.body);
    const equipoGuardado = await nuevoEquipo.save();
    res.status(201).json(equipoGuardado);
  } catch (error) {
    res.status(400).json({ error: 'No se pudo guardar el equipo', detalle: error.message });
  }
});

// 4. OBTENER TODOS / FILTRAR (Busca todos o filtra por parámetros de URL)
app.get('/equipos', async (req, res) => {
  try {
    const equipos = await Equipo.find(req.query); 
    res.status(200).json(equipos);
  } catch (error) {
    res.status(500).json({ error: 'Error al buscar los equipos', detalle: error.message });
  }
});

// 5. OBTENER POR ID (Busca un único equipo por su identificador único de MongoDB)
app.get('/equipos/:id', async (req, res) => {
  try {
    const equipo = await Equipo.findById(req.params.id);
    if (!equipo) {
      return res.status(404).json({ mensaje: 'Equipo no encontrado' });
    }
    res.status(200).json(equipo);
  } catch (error) {
    res.status(400).json({ error: 'ID inválido o error en la consulta', detalle: error.message });
  }
});

// 6. MODIFICAR / ACTUALIZAR (Modifica campos de un equipo por su ID)
app.put('/equipos/:id', async (req, res) => {
  try {   
    const equipoActualizado = await Equipo.findByIdAndUpdate(req.params.id, req.body, { 
        new: true, runValidators: true
     });    
    if (!equipoActualizado) {
      return res.status(404).json({ mensaje: 'Equipo no encontrado para modificar' });
    }
    res.status(200).json(equipoActualizado);
  } catch (error) {
    res.status(400).json({ error: 'Error al modificar el equipo', detalle: error.message });
  }
});

// 7. ELIMINAR (Borra un equipo permanentemente por su ID)
app.delete('/equipos/:id', async (req, res) => {
  try {
    const equipoEliminado = await Equipo.findByIdAndDelete(req.params.id);
    if (!equipoEliminado) {
      return res.status(404).json({ mensaje: 'Equipo no encontrado para eliminar' });
    }
    res.status(200).json({ mensaje: 'Equipo eliminado correctamente', equipo: equipoEliminado });
  } catch (error) {
    res.status(400).json({ error: 'Error al eliminar el equipo', detalle: error.message });
  }
});

// 8. ENCENDIDO DEL SERVIDOR
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando peticiones en http://localhost:${PORT}`);
});