const express = require('express')
const bcrypt = require('bcryptjs')
const { createApi } = require('../restify')
const { User } = require('../models/user')
const { auth } = require('../auth2.js')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/user',
    Model: User,
    querySchema: { },
    permission: 'user',
    permissionPerField: {
        status: 'user:patch:status',
        password: 'user:patch:password'
    },
    async preWrite(req, doc){
        let {password} = req.body
        if(password){
            let password = req.body.password
            const salt = await bcrypt.genSalt(10)
            password = await bcrypt.hash(password, salt)
            req.body.password = password
        }        
    }
})

module.exports = router
