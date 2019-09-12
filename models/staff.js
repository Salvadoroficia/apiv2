const mongoose = require('mongoose')

const StaffSchema = new mongoose.Schema({
    email: {type: String, required: true},
    name: String,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

const Staff = mongoose.model('Staff', StaffSchema)

const Coordinator = Staff.discriminator('Coordinator', new mongoose.Schema({
    sede: String
}))

const Therapist = Staff.discriminator('Therapist', new mongoose.Schema({
    phone: String,
    car: String
}))

module.exports = { Staff, Coordinator, Therapist }
