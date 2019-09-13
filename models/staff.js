const mongoose = require('mongoose')

const StaffSchema = new mongoose.Schema({
    email: {type: String, required: true},
    name: String,
    role: String,
    isUserCreated: Boolean,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

const Staff = mongoose.model('Staff', StaffSchema)

const Therapist = Staff.discriminator('Therapist', new mongoose.Schema({    
    phone: String,
    car: String,
    sede: String,
    isCoordinator: Boolean    
}))
/*
const Coordinator = Staff.discriminator('Coordinator', new mongoose.Schema({
    phone: String,
    car: String,
    sede: String
}))
*/
module.exports = { Therapist }
