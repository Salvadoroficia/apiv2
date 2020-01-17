const mongoose = require('mongoose')
const {User} = require('./user')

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

ParentSchema.post('save', async function(doc) {
    const data = {
                  name: doc.name, surname: doc.surname, 
                  nameSearch: doc.nameSearch, phone: doc.phone
                }
    await User.updateMany({'father._id': doc._id}, {father: data})
    await User.updateMany({'mother._id': doc._id}, {mother: data})
})

const Parent = mongoose.model('Parent', ParentSchema)

module.exports = { Parent }