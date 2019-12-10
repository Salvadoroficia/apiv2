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
        if(method === 'post'){
            const u = new User({
                email: req.body.email,
                employeeId: _id,
                sede: req.body.sede,
                status: 'active'
            })
            await u.save()
        }
    }
})

module.exports = router
