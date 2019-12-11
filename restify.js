const { middleware: query } = require('querymen')

function securize(required){
    required = required || []
    return function securize(req, res, next){
        for(let k of required){
            if(req.querymen.query[k] === undefined){
                return next(new Error('required ' + k))
            }
        }
        req.querymen.query = {$and: [req.querymen.query, req.restify.authResult]}
        next()
    }
}

function populatev2(population){
    return function(req, res, next){
        if(!population){
            return next()
        }
        const ret = []
        for(let pop of population){
            let aux = []
            for(let s of Object.keys(req.querymen.select)){
                if(s.startsWith(pop + '.')){
                    aux.push(s.split('.').slice(1).join('.'))
                    delete req.querymen.select[s]
                }
            }
            if(aux.length > 0){
                ret.push({path: pop, select: aux.join(' ')})
            }
        }
        if(ret.length > 0){
            req.restify.populate = ret
        }
        next()
    }
}

/*
function populate(req, res, next){
    let path = null
    let field = null
    let splitted = []
    const populateKeys = new Set()
    const select = Object.keys(req.querymen.select).reduce((obj, v)=>{ 
        splitted = v.match(/(.+)\.(.+)/)
        if(splitted === null) return obj
        populateKeys.add(v)
        //splitted = v.split('.')
        path = splitted[1]
        field = splitted[2]
        if(//path && field && 
            req.querymen.select[v] === 1){
            obj[path] = {...obj[path], [field]: 1}
        }
        //delete req.querymen.select[v]
        return obj
    }, {})

    for(let key of populateKeys){
        delete req.querymen.select[key]
    }

    let aux = null
    const result = Object.keys(select).reduce((arr, v)=>{
        aux = Object.keys(select[v])
        arr.push({path: v, select: aux.join(' ')})
        return arr
    }, [])
    if(result.length > 0){
        req.restify.populate = result
    }
    next()
}
*/

function injectionMiddleware(method, f){
    let payload = { method } 
    
    if(typeof f === 'function'){
        payload = {...payload, ...f(method)}
    }
    else if(f === undefined){
        payload = {}
    }else{
        payload = {...payload, ...f}
    }
    return function(req, res, next){
        try{
            req.restify = {...payload, ...req.token}
            next()
        }catch(err){
            next(err)
        }
    }
}

function filterPrivate(role, private, select){
    for(let key of Object.keys(private || {})){
        if(!private[key].includes(role))
            delete select[key]
    }
    if(role !== 'admin'){
        delete select['createdBy']
        delete select['updatedBy']
    }
    select['_id'] = 1
}

function createAggregate({router, Model, auth, path, injection, permission, querySchema, name, pipeline}){
    router.get(path + '/aggregate/' + name, 
               injectionMiddleware('aggregate', injection),
               auth(permission),
               query(querySchema),
               async function(req, res, next){
                    try{
                        const {query} = req.querymen
                        const pip = pipeline(query)
                        const ret = await Model.aggregate(pip)
                        res.json(ret)
                    }catch(err){
                        next(err)
                    }
            }
    )
}

function createApi({router, auth, path, injection, permission, permissionPerField, Model, limit, querySchema, required, readOnly, preWrite, private, postWrite, population}){
    router.get(path, injectionMiddleware('get', injection), auth(permission + ':get'), query(querySchema), securize(required), async function(req, res, next){
        try{
            const {query, select, cursor} = req.querymen
            //if(limit === false) delete cursor.limit
            if(req.query.limit === undefined){
                if(limit === false) delete cursor.limit
            }
            filterPrivate(req.restify.role, private, select)
            
            const ret = await Model.find(query, select, cursor).lean()
            res.json(ret)
        }catch(err){
            next(err)
        }
    })

    router.get(path + '/count', injectionMiddleware('get', injection), auth(permission + ':get'), query(querySchema), async function(req, res, next){
        try{
            const {query } = req.querymen
            const count = await Model.countDocuments(query)
            res.json({count})
        }catch(err){
            next(err)
        }
    })

    router.get(path + '/:_id', injectionMiddleware('getOne', injection), auth(permission + ':getOne'), query(), populatev2(population), async function(req, res, next){
        try{
            const {select} = req.querymen
            filterPrivate(req.restify.role, private, select)
            /*
            for(let key of private || []){
                delete select[key]
            }
            select['_id'] = 1
            */
            let ret = await Model.findById(req.params._id, select) //, {lean: true}
            const populate = req.restify.populate            
            if(populate){
                await ret.populate(populate).execPopulate()
            }
            res.json(ret)
        }catch(err){
            next(err)
        }
    })

    router.post(path, injectionMiddleware('post', injection), auth(permission + ':post'), async function(req, res, next){
        try{
            /*if(Array.isArray(req.body)){
                for(let v of req.body){
                    if(preWrite){
                        await preWrite(req, v)
                    }
                    v.createdBy = req.restify._id
                    v.createdAt = new Date()        
                }
                const ret = await Model.insertMany(req.body)
                if(postWrite){
                    await postWrite('post', req)
                }
                res.json(ret.map(x => x._id))
            }else{*/
                if(preWrite){
                    await preWrite(req, req.body)
                }
                req.body.createdBy = req.restify._id
                req.body.createdAt = new Date()
                const m = new Model(req.body)
                await m.save()
                if(postWrite){
                    await postWrite('post', req, m._id)
                }
                res.json({_id: m._id})
            //}
        }catch(err){
            next(err)
        }
    })

    router.patch(path + '/:_id/:field', injectionMiddleware('patch', injection), auth(permissionPerField), async function(req, res, next){
        try{
            const doc = {[req.params.field]: req.body['value']}
            if(preWrite){
                await preWrite(req, doc)
            }
            req.body.updatedBy = req.restify._id
            req.body.updatedAt = new Date()
            for(let key of readOnly || []){
                delete req.body[key]
            }
            await Model.updateOne({_id: req.params._id}, doc)
            if(postWrite){
                await postWrite('patch', req)
            }
            res.end()            
        }catch(err){
            next(err)
        }
    })

    router.patch(path + '/:_id', injectionMiddleware('patch', injection), auth(permission + ':patch'), async function(req, res, next){
        try{
            if(preWrite){
                await preWrite(req, req.body)
            }
            req.body.updatedBy = req.restify._id
            req.body.updatedAt = new Date()
            for(let key of readOnly || []){
                delete req.body[key]
            }
            await Model.updateOne({_id: req.params._id}, req.body)
            if(postWrite){
                await postWrite('patch', req)
            }
            res.end()            
        }catch(err){
            next(err)
        }
    })

    router.delete(path + '/:_id', injectionMiddleware('delete', injection), auth(permission + ':delete'), async function(req, res, next){
        try{
            await Model.deleteOne({_id: req.params._id})
            res.end()
        }catch(err){
            next(err)
        }
    })
}

function m2mApi({router, path, permission, left, right, Model, auth, injection}){
    router.get(path + '/left/:_id', injectionMiddleware('get', injection), auth(permission + ':get'), query(), async function(req, res, next){
        try{
            const {select} = req.querymen
            select['_id'] = 1
            const rel = await Model.find({[right]: req.params._id})
            const ret = await Model.populate(rel, {path: left, select, lean: true})
            res.json(ret.map(x=>x[left]))
        }catch(err){
            next(err)
        }
    })

    router.get(path + '/right/:_id', injectionMiddleware('get', injection), auth(permission + ':get'), query(), async function(req, res, next){
        try{
            const {select} = req.querymen
            select['_id'] = 1
            const rel = await Model.find({[left]: req.params._id})
            const ret = await Model.populate(rel, {path: right, select, lean: true})
            res.json(ret.map(x=>x[right]))
        }catch(err){
            next(err)
        }
    })

    router.delete(path + '/:_id', injectionMiddleware('delete', injection), auth(permission + ':delete'), async function(req, res, next){    
        try{
            await Model.deleteOne({_id: req.params._id})
            res.end()
        }catch(err){
            next(err)
        }
    })

    router.post(path, injectionMiddleware('post', injection), auth(permission + ':post'), async function(req, res, next){
        try{
            //req.body.createdBy = req.restify.userId
            //req.body.createdAt = new Date()
            const m = new Model(req.body)
            await m.save()
            res.json({_id: m._id})
        }catch(err){
            next(err)
        }
    })
}

module.exports = { createApi, createAggregate }