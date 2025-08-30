const Product = require("../models/Product");
const Category = require("../models/Category");
const User = require("../models/User");

const countAllDocuments = async (req, res)=>{
    try{
        const products = await Product.countDocuments();
        const category = await Category.countDocuments();
        const user = await User.countDocuments();

        const countAll = { products, category, user};
        res.status(201).json({
            status:true,
            data: countAll
        });
    } catch (err) {
        console.error("Error in adding product:", err.message);
        res.status(500).json({ error: err.message });
    }
}

module.exports = {countAllDocuments};