// controllers/colorController.js
const Color = require("../models/Color.js");

// CREATE
const addColor = async (req, res) => {
  try {
    const color = new Color(req.body);
    await color.save();
    res.status(201).json(color);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// READ ALL
const getAllColors = async (req, res) => {
  try {
    const colors = await Color.find();
    res.json(colors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// READ ONE
const getColor = async (req, res) => {
  try {
    const color = await Color.findById(req.params.id);
    if (!color) return res.status(404).json({ message: "Color not found" });
    res.json(color);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE
const updateColor = async (req, res) => {
  try {
    const color = await Color.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!color) return res.status(404).json({ message: "Color not found" });
    res.json(color);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE
const deleteColor = async (req, res) => {
  try {
    const color = await Color.findByIdAndDelete(req.params.id);
    if (!color) return res.status(404).json({ message: "Color not found" });
    res.json({ message: "Color deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addColor, getAllColors, getColor, updateColor, deleteColor };