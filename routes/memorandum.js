const express = require('express')
const { createApi } = require('../restify')
const { Memorandum } = require('../models/memorandum')
const { auth } = require('../auth')

const router = express.Router()

const queryMemorandumSchema = {
    tea_id: {
        type: String,
        paths: ['tea._id']
    },
    therapistId:{
        type: String
    },
    dateInit: {
        type: Date,
        paths: ['date'],
        operator: '$gte'
    },
    dateEnd: {
        type: Date,
        paths: ['date'],
        operator: '$lte'
    },
    //limit: {max: 20}
}

createApi({
    router,
    auth,
    path: '/api/protected/memorandum',
    Model: Memorandum,
    required: [], //['tea_id'],
    readOnly: ['tea_id'],
    preWrite: (req, doc) => {
        doc.author = req.restify.name
        //doc.tea = doc.tea_id.name + ' ' + doc.tea_id.surname
        doc.therapistId = req.restify.therapistId
    },
    querySchema: queryMemorandumSchema,
    permission: 'tea:memorandum'
})

module.exports = router