const mongoose = require('mongoose')
const { Parent } = require('./parent')
//const { Employee } = require('./staff')
const latinize = require('latinize')

const ParentSubSchema = new mongoose.Schema({
    _id: { type: mongoose.ObjectId, ref: Parent },
    name: String,
    surname: String,
    nameSearch: String
})

const TEASchema = new mongoose.Schema({
    name: String,
    surname: String,
    nameSearch: String,
    school: String,
    dateOfBirth: Date,
    father: ParentSubSchema, //{type: mongoose.ObjectId, ref: Parent },
    mother: ParentSubSchema, //{type: mongoose.ObjectId, ref: Parent },
    //therapists: [{type: mongoose.ObjectId, ref: Employee }],
    sede: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

TEASchema.pre('save', async function() {
    this.nameSearch = latinize(this.name + ' ' + this.surname)
})

const TEA = mongoose.model('TEA', TEASchema)

module.exports = { TEA }