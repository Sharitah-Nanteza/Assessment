const mongoose = require('mongoose');
const dashboardSchema = new mongoose.Schema({
  product_name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  color: {
    type: String,
    required: true
  }
});


module.exports = mongoose.model('Dashboard', dashboardSchema);