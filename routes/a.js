const express = require('express')
const { createApi } = require('../restify')
const { A } = require('../model')
const { auth } = require('../auth')

const router = express.Router()

const querySchema = {
    a: {
        type: RegExp
      },
    limit: {max: 100}
}

createApi({
    router,
    auth,
    path: '/api/protected/a',
    Model: A,
    preWrite: (req) => {
        req.body.c = 54321
        req.body.author = req.restify.userId
    },
    querySchema,
    permission: 'aaa' 
})

module.exports = router