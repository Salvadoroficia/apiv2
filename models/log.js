const mongoose = require('mongoose')

const LogSchema = new mongoose.Schema({
    error: Object,
    msg: String,
    role: String,
    userId: String,
    email: String,
    permission: String,
    createdAt: {type: Date, index: true}
})

const Log = mongoose.model('Log', LogSchema)

function log(data){
    data.createdAt = new Date()
    const l = new Log(data)
    l.save().catch(console.error)
}

module.exports = { log }