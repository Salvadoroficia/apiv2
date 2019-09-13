const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    status: String, //active, inactive, pendingVerification
    email: {type: String, required: true},
    name: String,
    sede: String,
    password: {type: String, required: true},
    role: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

const User = mongoose.model('User', UserSchema)

module.exports = { User }