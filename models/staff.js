const mongoose = require('mongoose')

const StaffSchema = new mongoose.Schema({
    email: {type: String, required: true},
    name: String,
    role: String,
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

const EmployeeSchema = new mongoose.Schema({
    email: {type: String, required: true, unique: true},
    emailRepeat: String,
    name: String,
    surname: String,
    nameSearch: String,
    role: String,
    phone: String,
    car: String,
    sede: String,
    isTherapist: Boolean,
    //isCoordinator: Boolean,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

const Employee = mongoose.model('Employee', EmployeeSchema)

module.exports = { Staff, Therapist, Employee }
