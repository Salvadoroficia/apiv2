const express = require('express')
const bcrypt = require('bcryptjs')
const { createApi } = require('../restify')
const { User } = require('../models/user')
const { auth } = require('../auth2.js')
const { removeAccess } = require('../user')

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
        if(doc.password){
            const salt = await bcrypt.genSalt(10)
            doc.password = await bcrypt.hash(doc.password, salt)
        }
        if(doc.timestamp !== undefined){
            doc.timestamp = +new Date()
        }
    },
    async postWrite(method, req){
        removeAccess(req.token.email)
    }
})

module.exports = router
