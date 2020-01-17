const { Memorandum } = require('../models/memorandum')
//const { TEA } = require('../models/tea')
const { getUserAccess } = require('../user')

async function isTeaTherapist(_id, req){
    const {teas} = await getUserAccess(req.restify.email)
    return teas && teas.map(x=>x+'').includes(req.params._id)
    //const t = await TEA.findById(_id, {therapists: 1}, {lean: true})
    //return t && t.therapists.map(x=>x+'').includes(req.token.therapistId)
}

async function isMemorandumOwner(_id, req){
    const m = await Memorandum.findById(_id, {therapistId: 1}, {lean: true})
    return m && m.therapistId + '' === req.token.therapistId
}

module.exports = {
    'tea:get': {},
    'tea:get:bySede':(req, params)=>({sede: params.sede}),
    //'tea:get:byTherapist': (req) => ({therapists: req.token.therapistId}),
    'tea:get:byTherapist': async function(req){
        const {teas} = await getUserAccess(req.restify.email)
        return {_id: {$in: teas}}
    },
    'tea:getOne:byTherapist': async function(req){        
        if(await isTeaTherapist(req.params._id, req)){
            return true
        }
        return false
    },
    'tea:memorandum:get:byThereapist': async function(req){
        return {therapistId: req.token.therapistId}
    },
    'tea:memorandum:post:ifTherapist': async function(req){
        if(await isTeaTherapist(req.body.tea._id, req)){
            return true
        }
        return false
    },
    'tea:memorandum:patch:ifOwner': async function(req){
        if(await isMemorandumOwner(req.params._id, req)){
            return true
        }
        return false
    },
    'user:patch:password:ifCurrentUser': async function(req){
        return req.params._id === req.token._id
    }
}
