const mongoose = require('mongoose')
//const { Therapist } = require('./staff')


const UserSchema = new mongoose.Schema({
    status: String, //active, inactive, pendingVerification
    email: {type: String, required: true, unique: true},
    password: String,
    role: String,
    timestamp: Number,
    name: String,
    sede: String,
    therapistId: {type: mongoose.ObjectId}, //, ref: Therapist },
    discriminator: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

const User = mongoose.model('User', UserSchema)

module.exports = { User }