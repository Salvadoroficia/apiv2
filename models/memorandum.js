const mongoose = require('mongoose')
const { TEA } = require('./tea')
const { Employee } = require('./staff')

const TEASubSchema = new mongoose.Schema({
    _id: { type: mongoose.ObjectId, ref: TEA },
    name: String,
    surname: String
})

const MemorandumSchema = new mongoose.Schema({
    text: String,
    //tea_id: { type: mongoose.ObjectId, ref: TEA },
    therapistId: {type: mongoose.ObjectId, ref: Employee, index: true },
    date: {type: Date, index: true},
    sede: String,
    author: String,
    absent: Boolean,
    absentReason: String,
    absentType: String,
    tea: TEASubSchema,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

MemorandumSchema.index({ 'tea._id': 1 })

const Memorandum = mongoose.model('Memorandum', MemorandumSchema)

module.exports = { Memorandum }