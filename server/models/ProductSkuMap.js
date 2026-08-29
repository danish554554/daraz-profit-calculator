const mongoose = require("mongoose");

const productSkuMapSchema = new mongoose.Schema(
  {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    sku: {
      type: String,
      required: true,
      trim: true
    },
    store_name: {
      type: String,
      default: "",
      trim: true
    }
  },
  { timestamps: true }
);

productSkuMapSchema.index({ sku: 1 }, { unique: true });

module.exports = mongoose.model("ProductSkuMap", productSkuMapSchema);