const roles = require('./auth2/index.js')
const permissions = require('./auth2/permissions')
const { log } = require('./models/log')

const isObject = function(a) {
    return (!!a) && (a.constructor === Object);
}

async function test(req, role, permission){
    if(isObject(permission)){
        permission = permission[req.params.field]
    }
    for(let key of Object.keys(roles)){
        let r = new RegExp(key)
        let result = r.exec(role)
        if(result){
            let alias = roles[key][permission]
            if(alias === undefined || alias === false) return false
            if(alias === true) return true
            let p = permissions[alias]
            if(p === true) return true
            if(p instanceof Function){
                let params = {...result.groups}
                return await p(req, params)
            }else{
                return {...p}
            }
        }
    }
    return false
}

function auth(permission){
    return async function(req, res, next){
        try{
            const result = await test(req, req.token.role, permission)
            req.restify.authResult = {...result}
            
            if(result === false){
                const email = req.token.email
                log({
                    email,
                    msg: 'not allowed! ' + req.token.role + ' ' + permission 
                })
                return res.status(401).json({error: 'not allowed!' + req.token.role + ' ' + permission})
                //return next(new Error('not allowed!' + req.token.role + ' ' + permission))
            }
            return next()
        }catch(err){
            next(err)
        }
    }
}

module.exports = { auth }