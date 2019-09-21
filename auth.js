const { Memorandum } = require('./models/memorandum')
const { TEA } = require('./models/tea')

const authTable = {
    'jefa': {
        'therapist:post': async ()=>true,

        'tea:get': async ()=>({}),
        'm2m:xxx:get': async ()=>true,
        'm2m:xxx:delete':async ()=>true,
        'm2m:xxx:post': async ()=>true,
        'tea:memorandum:patch': async function(req){
            return true
        },
        'tea:memorandum:get': async function(req){
            return {}
        },
        'tea:memorandum:getOne': async function(req){
            return {}
        },
        'tea:memorandum:post': async function(req){
            return true
        },
        'tea:memorandum:delete': async function(req){
            return true
        },
        'user:post': async function(req){
            return true
        },
        'user:patch': async function(req){
            return true
        },
        'user:getOne': async function(req){
            return {}
        }
    },
    'terapeuta': {
        'tea:memorandum:patch': async function(req){
            const m = await Memorandum.findById(req.params._id, {author: 1}, {lean: true})
            if(m && m.author === req.token.userId){
                return true
            }
            return false
        },
        'tea:memorandum:get': async function(req){
            const t = await TEA.findById(req.query.tea_id, {therapists: 1}, {lean: true})
            if(t && t.therapists.includes(req.token.userId)){
                return {}
            }
            return false
        },
        'tea:memorandum:post': async function(req){
            const t = await TEA.findById(req.body.tea_id, {therapists: 1}, {lean: true})
            if(t && t.therapists.includes(req.token.userId)){
                return true
            }
            return false
        }
    },
    'coordinadora': {
        'tea:memorandum:patch': async function(req){
            const m = await Memorandum.findById(req.params._id, {author: 1}, {lean: true})
            if(m && m.author === req.token.userId){
                return true
            }
            return false
        },
        'tea:memorandum:get': async function(req){
            return {sede: req.token.sede}
        },
        'tea:memorandum:post': async function(req){
            const t = await TEA.findById(req.body.tea_id, {sede: 1}, {lean: true})
            if(t && t.sede === req.token.sede){
                return true
            }
            return false
        }
    }
}

async function auth(req, res, next){
    try{
        req.restify.authResult = {}

        const f = authTable[req.token.role][req.restify.path]
        if(!f){
            return next(new Error('not allowed!'))
        }
        const ret = await f(req)
        if(ret === false){
            return next(new Error('not allowed!'))
        }else{
            req.restify.authResult = ret
            return next()
        }
    }catch(err){
        next(err)
    }
}

module.exports = { auth, authTable }