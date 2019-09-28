const mongoose = require('mongoose')
const { TEA } = require('./tea')
const { Therapist } = require('./staff')

const MemorandumSchema = new mongoose.Schema({
    //text: {type: String, required: true},
    text: String,
    tea_id: { type: mongoose.ObjectId, ref: TEA },
    therapistId: {type: mongoose.ObjectId, ref: Therapist },
    date: Date,
    author: String,
    userId: String,
    //sede: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})
const Memorandum = mongoose.model('Memorandum', MemorandumSchema)

module.exports = { Memorandum }