const { Memorandum } = require('./models/memorandum')
const { TEA } = require('./models/tea')

const authTable = {
    'jefa': {
        'aaa:getOne': async ()=>true,
        'aaa:get': async ()=>({}),
        'aaa:post': async ()=>true,
        'aaa:patch': async ()=>true,
        'aaa:delete': async ()=>true,
        //
        'therapist:post': async ()=>true,

        'tea:get': async ()=>({}),
        'm2m:xxx:get': async ()=>true,
        'm2m:xxx:delete':async ()=>true,
        'm2m:xxx:post': async ()=>true,
        'tea:memorandum:patch': async function(req){
            return false
        },
        'tea:memorandum:get': async function(req){
            return {}
        },
        'tea:memorandum:getOne': async function(req){
            return true
        },
        'tea:memorandum:post': async function(req){
            return false
        },
        'tea:memorandum:delete': async function(req){
            return false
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
        'memorandum:absent': async function(req){
            return true
        },
        'parent:get': async function(req){
            return {}
        },
        'parent:getOne': async function(req){
            return {}
        },
        'parent:patch': async function(req){
            return true
        },
        'parent:post': async function(req){
            return true
        },
        'tea:patch': async function(req){
            return true
        },
        'tea:post': async function(req){
            return true
        },
        'tea:get': async function(req){
            return {therapists: req.token.therapistId}
        },
        'tea:getOne': async function(req){
            const t = await TEA.findById(req.params._id, {therapists: 1}, {lean: true})
            if(t && t.therapists.map(x=>x+'').includes(req.token.therapistId)){
                return true
            }
            return false
        },
        'tea:memorandum:delete': async function(req){
            const m = await Memorandum.findById(req.params._id, {therapistId: 1}, {lean: true})
            if(m && m.therapistId + '' === req.token.therapistId){
                return true
            }
            return false
        },
        'tea:memorandum:patch': async function(req){
            const m = await Memorandum.findById(req.params._id, {therapistId: 1}, {lean: true})
            if(m && m.therapistId + '' === req.token.therapistId){
                return true
            }
            return false
        },
        'tea:memorandum:get': async function(req){
            return {therapistId: req.token.therapistId}
            //const t = await TEA.findById(req.query.tea_id, {therapists: 1}, {lean: true})
            //if(t && t.therapists.map(x=>x+'').includes(req.token.therapistId)){
            //    return {}
            //}
            //return false
        },
        'tea:memorandum:post': async function(req){
            let t = null
            if(Array.isArray(req.body)){
                t = await TEA.findById(req.body[0].tea._id, {therapists: 1}, {lean: true})
            }else{
                t = await TEA.findById(req.body.tea._id, {therapists: 1}, {lean: true})
            }
            if(t && t.therapists.map(x=>x+'').includes(req.token.therapistId)){
                return true
            }
            return false
        }
    },
    'coordinadora':{
        'tea:get': async function(req){
            return {sede: req.token.sede}
        },
        'tea:memorandum:delete': async function(req){
            const m = await Memorandum.findById(req.params._id, {userId: 1}, {lean: true})
            if(m && m.userId === req.token.userId){
                return true
            }
            return false
        },
        'tea:memorandum:patch': async function(req){
            const m = await Memorandum.findById(req.params._id, {userId: 1}, {lean: true})
            if(m && m.userId === req.token.userId){
                return true
            }
            return false
        },
        'tea:memorandum:get': async function(req){
            const t = await TEA.findById(req.query.tea_id, {sede: 1}, {lean: true})
            if(t && t.sede === req.token.sede){
                return {}
            }
            return false
        },
        'tea:memorandum:post': async function(req){
            let t = null
            if(Array.isArray(req.body)){
                t = await TEA.findById(req.body[0].tea_id, {therapists: 1}, {lean: true})
            }else{
                t = await TEA.findById(req.body.tea_id, {therapists: 1}, {lean: true})
            }
            if(t && t.therapists.includes(req.token.userId)){
                return true
            }
            return false
        }
    } 
}

function auth(permission){
    return async function(req, res, next){
        try{
            req.restify.authResult = {}

            const f = authTable[req.token.role][permission]
            if(!f){
                return next(new Error('not allowed!' + req.token.role + ' ' + permission))
            }
            const ret = await f(req)
            if(ret === false){
                return next(new Error('not allowed!' + req.token.role + ' ' + permission))
            }else{
                req.restify.authResult = ret
                return next()
            }
        }catch(err){
            next(err)
        }
    }
}

module.exports = { auth, authTable }