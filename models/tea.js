const mongoose = require('mongoose')
const { Parent } = require('./parent')
const { Therapist } = require('./staff')

const TEASchema = new mongoose.Schema({
    name: String,
    surname: String,
    nameSearch: String,
    school: String,
    dateOfBirth: Date,
    father: {type: mongoose.ObjectId, ref: Parent },
    mother: {type: mongoose.ObjectId, ref: Parent },
    therapists: [{type: mongoose.ObjectId, ref: Therapist }],
    sede: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})
const TEA = mongoose.model('TEA', TEASchema)

module.exports = { TEA }