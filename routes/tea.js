const express = require('express')
const { createApi } = require('../restify')
const { TEA } = require('../models/tea')
const { auth } = require('../auth')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/tea',
    Model: TEA,
    querySchema: {
        surname: {type: RegExp},
        father: {type: String},
        mother: {type: String},
        maxAge: {
            type: Date,
            paths: ['dateOfBirth'],
            operator: '$gte'
        },
        minAge: {
            type: Date,
            paths: ['dateOfBirth'],
            operator: '$lte'
        },
        //limit: false
    },
    permission: 'tea'
})

module.exports = router