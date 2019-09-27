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
    querySchema: {surname: {type: RegExp}},
    permission: 'tea'
})

module.exports = router