const express = require('express')
const { createApi } = require('../restify')
const { TEA } = require('../models/tea')
const { auth } = require('../auth2.js')
//const latinize = require('latinize')

const router = express.Router()

createApi({
    router,
    auth,
    path: '/api/protected/tea',
    Model: TEA,
    limit: false,
    //population: ['father', 'mother', 'therapists'],
    querySchema: {
        surname: {type: RegExp, paths: ['nameSearch']},
        fatherName: {type: RegExp, paths: ['father.nameSearch']},
        motherName: {type: RegExp, paths: ['mother.nameSearch']},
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
        }
    },
    //preWrite: (req, doc) => {
    //    doc.nameSearch = latinize(doc.name + ' ' + doc.surname)
    //},
    permission: 'tea'
})

module.exports = router