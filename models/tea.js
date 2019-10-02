const mongoose = require('mongoose')
const { Therapist } = require('./staff')

const TEASchema = new mongoose.Schema({
    name: String,
    surname: String,
    nameSearch: String,
    school: String,
    dateOfBirth: Date,
    //therapists: [String],
    therapists: [{type: mongoose.ObjectId, ref: Therapist }],
    sede: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})
const TEA = mongoose.model('TEA', TEASchema)

module.exports = { TEA }