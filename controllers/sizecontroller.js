// controllers/sizeController.js
const Size = require("../models/Size.js");
const { slugify } = require("../utils/createSlug.js");

// CREATE
const addSize = async (req, res) => {
    console.log(req.body);
  try {
    const size = new Size({...req.body, slug: !slug ? slugify(req.body.name) : req.body.slug});
    await size.save();
    res.status(201).json(size);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// READ ALL
const getAllSizes = async (req, res) => {
  try {
    const sizes = await Size.find();
    res.json({status:true, data:sizes});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// READ ONE
const getSize = async (req, res) => {
  try {
    const size = await Size.findById(req.params.id);
    if (!size) return res.status(404).json({ message: "Size not found" });
    res.json(size);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE
const updateSize = async (req, res) => {
  try {
    const size = await Size.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!size) return res.status(404).json({ message: "Size not found" });
    res.json(size);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE
const deleteSize = async (req, res) => {
  try {
    const size = await Size.findByIdAndDelete(req.params.id);
    if (!size) return res.status(404).json({ message: "Size not found" });
    res.json({ message: "Size deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addSize, getAllSizes, getSize, updateSize, deleteSize }