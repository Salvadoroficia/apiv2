const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const UserSchema = new mongoose.Schema({
    status: String, //active, inactive, pendingVerification
    email: {type: String, required: true, unique: true},
    password: String,
    role: String,
    timestamp: Number,
    name: String,
    sede: String,
    therapistId: {type: mongoose.ObjectId}, //, ref: Therapist },
    teas: [{type: mongoose.ObjectId, ref: 'TEA' }],
    discriminator: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

const User = mongoose.model('User', UserSchema)

async function createAdminIfNotExists(){
    let admin = await User.findOne({email: 'admin'})
    if(!admin){
        const salt = await bcrypt.genSalt(10)
        const password = await bcrypt.hash(process.env.ADMINPASSWORD, salt)
        admin = new User({email: 'admin', role: 'admin', status: 'active', password})
        await admin.save()
    }
}

module.exports = { User, createAdminIfNotExists }