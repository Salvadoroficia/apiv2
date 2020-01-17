const mongoose = require('mongoose')
const latinize = require('latinize')

const TEASubSchema = new mongoose.Schema({
    _id: { type: mongoose.ObjectId, ref: 'TEA' },
    name: String,
    surname: String
})

/*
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
*/ 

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
    teas: [TEASubSchema],
    //isCoordinator: Boolean,
    createdBy: String,
    createdAt: Date,
    updatedBy: String,
    updatedAt: Date
})

EmployeeSchema.pre('save', async function() {
    this.wasNew = this.isNew
    const {email} = this
    this._email = email
    this.nameSearch = latinize(this.name + ' ' + this.surname)
    if(this.isModified){
        delete this.email
        delete this.emailRepeat
    }
    if(['terapeuta', 'terapeuta-coordinadora', 'terapeuta-jefa'].includes(this.role)){
        this.isTherapist = true
    }else{
        this.isTherapist = false
    }
    if(this.isNew){
        const user = await Employee.findOne({email})
        if(user){
            const err = new Error('email ya en uso')
            err.code = 'EmailAlreadyInUse'
            throw err
        }
    }
})

EmployeeSchema.post('save', async function(doc) {
    let {_id, sede, role, _email: email, name, surname, teas} = doc     
    name = name + ' ' + surname   
    if(role === 'terapeuta-coordinadora'){ //pensar esto
        role = role + '/' + sede
    }
    if(doc.wasNew){
        const u = new User({
            email,
            therapistId: _id,
            name,
            sede,
            teas,
            role,
            status: 'inactive',
            password: null
        })
        await u.save()
    }else{
        await User.updateOne({email}, {name, role, sede, teas})
    }
})

const Employee = mongoose.model('Employee', EmployeeSchema)

//module.exports = { Staff, Therapist, Employee }
module.exports = { Employee }

