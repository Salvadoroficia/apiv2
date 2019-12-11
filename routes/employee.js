const express = require('express')
const { createApi } = require('../restify')
const { Employee } = require('../models/staff')
const { User } = require('../models/user')
const { auth } = require('../auth2.js')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/employee',
    Model: Employee,
    querySchema: {
        role: {type: String}
    },
    permission: 'employee',
    async postWrite(method, req, _id){
        let {sede, role, email} = req.body
        if(role === 'terapeuta-coordinadora'){
            role = role + '/' + sede
        }
        if(method === 'post'){
            const u = new User({
                email,
                employeeId: _id,
                sede,
                role,
                status: 'inactive',
                password: null
            })
            await u.save()
        }else{
            await User.updateOne({email}, {role, sede})
        }
    }
})

module.exports = router
