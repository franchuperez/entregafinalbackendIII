const express = require('express');
const router = express.Router();
const adoptionService = require('../services/adoption.service');

/**
 * GET /api/adoptions
 * Obtiene todas las adopciones
 */
router.get('/', async (req, res) => {
  try {
    const adoptions = await adoptionService.getAll();
    res.status(200).json({
      status: 'success',
      results: adoptions.length,
      data: adoptions
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Error al obtener adopciones',
      error: error.message
    });
  }
});

/**
 * GET /api/adoptions/:aid
 * Obtiene una adopción por ID
 */
router.get('/:aid', async (req, res) => {
  try {
    const adoption = await adoptionService.getById(req.params.aid);
    if (!adoption) {
      return res.status(404).json({
        status: 'error',
        message: 'Adopción no encontrada'
      });
    }
    res.status(200).json({
      status: 'success',
      data: adoption
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Error al obtener adopción',
      error: error.message
    });
  }
});

/**
 * POST /api/adoptions/:uid/:pid
 * Crea una adopción: usuario uid adopta mascota pid
 */
router.post('/:uid/:pid', async (req, res) => {
  try {
    const { uid, pid } = req.params;
    const adoption = await adoptionService.create(uid, pid);
    res.status(201).json({
      status: 'success',
      message: 'Adopción realizada correctamente',
      data: adoption
    });
  } catch (error) {
    const status = error.message.includes('no encontrad') ? 404
      : error.message.includes('ya fue adoptada') ? 400
      : 500;
    res.status(status).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
