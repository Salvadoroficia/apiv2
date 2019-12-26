const express = require('express')
const { createApi, createAggregate } = require('../restify')
const { Memorandum } = require('../models/memorandum')
const { auth } = require('../auth2')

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
    //readOnly: ['tea_id'],
    preWrite: (req, doc) => {
        doc.author = req.restify.name
        //doc.tea = doc.tea_id.name + ' ' + doc.tea_id.surname
        //doc.userId = req.restify._id
        doc.sede = req.restify.sede
        doc.therapistId = req.restify.therapistId
    },
    querySchema: queryMemorandumSchema,
    permission: 'tea:memorandum'
})

const queryAbsent = {
    tea_id: {
        type: String,
        paths: ['tea._id']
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
    }
}

createAggregate({
    router,
    ids: ['tea._id'],
    Model: Memorandum,
    auth,
    path: '/api/protected/memorandum',
    name: 'absent',
    permission: 'memorandum:absent',
    querySchema: queryAbsent,
    pipeline(query){
        return [
            { $match: { ...query, absent: true } },
            { $sort: { date: -1}}, 
            { $group: { _id: "$author", count: { $sum: 1 },
                        absents: { $push:  { tea: "$tea", 
                                             date: '$date', 
                                             reason: "$absentReason",
                                             type: "$absentType"
                                            }
                                        }
                      }
            }
        ]
    }
})

module.exports = router