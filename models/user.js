const mongoose = require('mongoose')
//const bcrypt = require('bcryptjs')

const UserSchema = new mongoose.Schema({
    email: {type: String, required: true},
    name: String,
    password: {type: String, required: true},
    role: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

/*
UserSchema.pre('save', async function(next){
    let user = this

    const salt = await bcrypt.genSalt(10)
    const hash = await bcrypt.hash(user.password, salt)
    user.password = hash
    next()
})

UserSchema.pre('updateOne', async function(next){
    const password = this._update.password
    if(password){
        const salt = await bcrypt.genSalt(10)
        const hash = await bcrypt.hash(password, salt)
        this._update.password = hash
        //user.password = hash
    }
    next()
})
*/

const User = mongoose.model('User', UserSchema)

module.exports = { User }