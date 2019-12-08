const express = require('express')
const { createApi } = require('../restify')
const { Therapist } = require('../models/staff')
const { User } = require('../models/user')
const { auth } = require('../auth')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/therapist',
    Model: Therapist,
    querySchema: {},
    permission: 'therapist',
    /*injection: function(method){
        return {path: 'therapist:' + method}
    },*/
    async postWrite(method, req, _id){
        if(method === 'post'){
            const u = new User({
                email: req.body.email,
                therapistId: _id,
                sede: req.body.sede,
                //discriminator: 'terapeuta',
                status: 'active'// 'pendingVerification'
            })
            await u.save()
        }
    }
})

module.exports = router
