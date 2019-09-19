const { Memorandum } = require('./models/memorandum')
const { TEA } = require('./models/tea')

const authTable = {
    'jefa': {
        'tea:get': async ()=>({}),
        'm2m:xxx:get': async ()=>true,
        'm2m:xxx:delete':async ()=>true,
        'm2m:xxx:post': async ()=>true,
        'user:memorandum:patch': async function(req){
            return true
        },
        'user:memorandum:get': async function(req){
            return {}
        },
        'user:memorandum:getOne': async function(req){
            return {}
        },
        'user:memorandum:post': async function(req){
            return true
        },
        'user:memorandum:delete': async function(req){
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
        'user:memorandum:patch': async function(req){
            const m = await Memorandum.findById(req.params._id, {author: 1}, {lean: true})
            if(m && m.author === req.token.userId){
                return true
            }
            return false
        },
        'user:memorandum:get': async function(req){
            const t = await TEA.findById(req.query.tea_id, {therapists: 1}, {lean: true})
            if(t && t.therapists.includes(req.token.userId)){
                return {}
            }
            return false
        },
        'user:memorandum:post': async function(req){
            const t = await TEA.findById(req.body.tea_id, {therapists: 1}, {lean: true})
            if(t && t.therapists.includes(req.token.userId)){
                return true
            }
            return false
        }
    },
    'coordinadora': {
        'user:memorandum:patch': async function(req){
            const m = await Memorandum.findById(req.params._id, {author: 1}, {lean: true})
            if(m && m.author === req.token.userId){
                return true
            }
            return false
        },
        'user:memorandum:get': async function(req){
            return {sede: req.token.sede}
        },
        'user:memorandum:post': async function(req){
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