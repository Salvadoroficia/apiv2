const mongoose = require('mongoose')

const TEASchema = new mongoose.Schema({
    name: String,
    surname: String,
    nameSearch: String,
    dateOfBirth: Date,
    therapists: [String],
    sede: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})
const TEA = mongoose.model('TEA', TEASchema)

module.exports = { TEA }