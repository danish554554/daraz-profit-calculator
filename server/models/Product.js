const mongoose = require("mongoose")

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  sku: {
    type: String,
    required: true
  },
  low_stock_limit:{
    type:Number,
    default:5
  },

  purchase_price: Number,
  selling_price: Number,
  stock: Number,
  created_at: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model("Product", productSchema)