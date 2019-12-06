const { Memorandum } = require('../models/memorandum')
const { TEA } = require('../models/tea')

function isTeaTherapist(_id, req){
    const t = await TEA.findById(_id, {therapists: 1}, {lean: true})
    return t && t.therapists.map(x=>x+'').includes(req.token.therapistId)
}

function isMemorandumOwner(_id, req){
    const m = await Memorandum.findById(_id, {therapistId: 1}, {lean: true})
    return m && m.therapistId + '' === req.token.therapistId
}

module.exports = {
    'tea:get': {},
    'tea:get:bySede':(req, params)=>({sede: params.sede}),
    'tea:get:byTherapist': (req) => ({therapists: req.token.therapistId}),
    'tea:getOne:byTherapist': async function(req){        
        if(isTeaTherapist(req.params._id, req)){
            return true
        }
        return false
    },
    'tea:memorandum:post:ifTherapist': async function(req){
        if(isTeaTherapist(req.body.tea._id, req)){
            return true
        }
        return false
    },
    'tea:memorandum:patch:ifOwner': async function(req){
        if(isMemorandumOwner(req.params._id, req)){
            return true
        }
        return false
    }
}
