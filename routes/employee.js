const express = require('express')
const { createApi } = require('../restify')
const { Employee } = require('../models/staff')
const { User } = require('../models/user')
const { auth } = require('../auth2.js')
const latinize = require('latinize')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/employee',
    Model: Employee,
    readOnly: ['email', 'emailRepeat'],
    querySchema: {
        surname: {type: RegExp, paths: ['nameSearch']},
        role: {type: RegExp},
        isTherapist: Boolean
    },
    permission: 'employee',
    /*async preWrite(req, doc){
        doc.nameSearch = latinize(doc.name + ' ' + doc.surname)
        if(['terapeuta', 'terapeuta-coordinadora', 'terapeuta-jefa'].includes(doc.role)){
            doc.isTherapist = true
        }else{
            doc.isTherapist = false
        }
        const {email} = doc
        if(!req.params._id){
            const user = await Employee.findOne({email})
            if(user){
                const err = new Error('email ya en uso')
                err.code = 'EmailAlreadyInUse'
                throw err
            }
        }
    },
    async postWrite(method, req, _id){
        let {sede, role, email, name, surname} = req.body        
        if(role === 'terapeuta-coordinadora'){ //pensar esto
            role = role + '/' + sede
        }
        if(method === 'post'){
            const u = new User({
                email,
                therapistId: _id,
                name: name + ' ' + surname,
                sede,
                role,
                status: 'inactive',
                password: null
            })
            await u.save()
        }else{
            await User.updateOne({email}, {role, sede})
        }
    }*/
})

module.exports = router
