const mongoose = require('mongoose')

const BSchema = new mongoose.Schema({
    b1: String,
    b2: Number,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

const B = mongoose.model('B', BSchema)

const ASchema = new mongoose.Schema({
    a: {type: String, required: true},
    b: { type: mongoose.ObjectId, ref: B },
    c: {type: Number},
    author: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})
const A = mongoose.model('A', ASchema)

const TSchema = new mongoose.Schema({
    x: String    
})

const T = mongoose.model('T', TSchema)

const HSchema = new mongoose.Schema({
    x: String
})
const H = mongoose.model('H', HSchema)

const THSchema = new mongoose.Schema({
    t: { type: mongoose.ObjectId, ref: T },
    h: { type: mongoose.ObjectId, ref: H }
})

const TH = mongoose.model('TH', THSchema)


module.exports = {A, B, T, H, TH}