const express = require('express')
const { createApi } = require('../restify')
const { Parent } = require('../models/parent')
const { auth } = require('../auth')
const latinize = require('latinize')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/parent',
    Model: Parent,
    querySchema: {
        //surname: {type: RegExp}
        surname: {type: RegExp, paths: ['nameSearch']},
    },
    async preWrite(req, doc){
        doc.nameSearch = latinize(doc.name + ' ' + doc.surname)
    },
    permission: 'parent'
})

module.exports = router