const express = require('express')
const { createApi } = require('../restify')
const { Parent } = require('../models/parent')
const { auth } = require('../auth')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/parent',
    Model: Parent,
    querySchema: {
        surname: {type: RegExp}
    },
    permission: 'parent'
})

module.exports = router