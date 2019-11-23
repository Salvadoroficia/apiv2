const mongoose = require('mongoose')

const ParentSchema = new mongoose.Schema({
    name: String,
    surname: String,
    nameSearch: String,
    phone: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})
const Parent = mongoose.model('Parent', ParentSchema)

module.exports = { Parent }