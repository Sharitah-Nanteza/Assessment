const mongoose = require('mongoose');
// * for esm compatibility
const passportLocalMongoose =
    require("passport-local-mongoose").default ||
    require("passport-local-mongoose");

const registrationSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    trim: true,
    required: true,
    unique: true
  },
  phoneNumber: {
    type: String,
    required: true,
  }
  // Passport-local-mongoose automatically injects secure 'hash' and 'salt' fields here.
  // Do not add a manual 'password' property!
});

// This tells passport to use the 'email' property for authenticating logins
registrationSchema.plugin(passportLocalMongoose, {
    usernameField: "email",
});

module.exports = mongoose.model('Registration', registrationSchema);