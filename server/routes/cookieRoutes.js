const express = require('express');
const { Cookie, OrderItem } = require('../models');
const { authenticateUser, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const cookies = await Cookie.findAll({
      order: [['displayOrder', 'ASC'], ['id', 'ASC']]
    });
    res.json(cookies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, imageUrl, isAvailable } = req.body;
    const newCookie = await Cookie.create({
      name,
      description,
      price,
      imageUrl,
      isAvailable
    });
    res.status(201).json(newCookie);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id/toggle', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const cookie = await Cookie.findByPk(req.params.id);
    if (!cookie) {
      return res.status(404).json({ message: 'Cookie not found.' });
    }

    cookie.isAvailable = !cookie.isAvailable;
    await cookie.save();

    res.json({ message: 'Cookie availability updated', cookie });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/reorder', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { orderedIds } = req.body;

    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ message: 'orderedIds array is required.' });
    }

    const updates = orderedIds.map((id, index) =>
      Cookie.update({ displayOrder: index }, { where: { id } })
    );
    await Promise.all(updates);

    res.json({ message: 'Menu order updated successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, imageUrl, isAvailable } = req.body;
    const cookie = await Cookie.findByPk(req.params.id);

    if (!cookie) {
      return res.status(404).json({ message: 'Cookie not found.' });
    }

    cookie.name = name ?? cookie.name;
    cookie.description = description ?? cookie.description;
    cookie.price = price ?? cookie.price;
    cookie.imageUrl = imageUrl ?? cookie.imageUrl;
    if (isAvailable !== undefined) cookie.isAvailable = isAvailable;

    await cookie.save();

    res.json({ message: 'Cookie updated successfully!', cookie });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const cookie = await Cookie.findByPk(req.params.id);
    if (!cookie) {
      return res.status(404).json({ message: 'Cookie not found.' });
    }

    await cookie.destroy();
    res.json({ message: 'Cookie deleted successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;