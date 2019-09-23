const { assert } = require('chai')
const { Memorandum } = require('../models/memorandum')
const { TEA } = require('../models/tea')
const { authTable } = require('../auth')

const mongoose = require('mongoose')
const uri = 'mongodb://localhost:27017/test'

let mem = null
let tea = null

before(async ()=>{
    //await mongoose.connect(uri, {useNewUrlParser: true})
    //await mongoose.connection.db.dropDatabase('test')

    tea = new TEA({name: 'miguel', sede: 'murcia', therapists: ['th@k.es']})
    await tea.save()
    mem = new Memorandum({tea_id: tea._id,
                          userId: 'th@k.es',
                          author: 'th@k.es', 
                          text: 'texto1'
                        })
    await mem.save()
})

after(async ()=>{
    //await mongoose.connection.close()
})

describe('suite path user:memorandum, coordinadora murcia', ()=>{
    it('test simple pass patch', async ()=>{
        
        const f = authTable['coordinadora']['tea:memorandum:patch']
        const req = {
            params: {
                _id: mem._id
            },
            token: {
                userId: 'th@k.es'
            }
        }
        const ret = await f(req)

        assert.isTrue(ret)
    })

    it('test simple not pass patch', async ()=>{
        
        const f = authTable['coordinadora']['tea:memorandum:patch']
        const req = {
            params: {
                _id: mem._id
            },
            token: {
                userId: 'none@k.es'
            }
        }
        const ret = await f(req)

        assert.isFalse(ret)
    })

    it('test simple pass post', async ()=>{
        
        const f = authTable['coordinadora']['tea:memorandum:post']
        const req = {
            body: {
                tea_id: tea._id
            },
            token: {
                userId: 'th@k.es',
                sede: 'murcia'
            }
        }
        const ret = await f(req)

        assert.isTrue(ret)
    })

    it('test simple not pass post', async ()=>{
        
        const f = authTable['coordinadora']['tea:memorandum:post']
        const req = {
            body: {
                tea_id: tea._id
            },
            token: {
                userId: 'th@k.es',
                sede: 'cartagena'
            }
        }
        const ret = await f(req)

        assert.isFalse(ret)
    })

})

describe('suite path user:memorandum, terapeuta', ()=>{
    it('test simple pass get', async ()=>{
        const f = authTable['terapeuta']['tea:memorandum:get']
        const req = {
            query: {
                tea_id: tea._id
            },
            token: {
                userId: 'th@k.es'
            }
        }
        const ret = await f(req)

        assert.deepEqual(ret, {})
    })

    it('test simple not pass get', async ()=>{
        const f = authTable['terapeuta']['tea:memorandum:get']
        const req = {
            query: {
                tea_id: tea._id
            },
            token: {
                userId: 'none@k.es'
            }
        }
        const ret = await f(req)

        assert.isFalse(ret)
    })

    it('test simple pass patch', async ()=>{
        
        const f = authTable['terapeuta']['tea:memorandum:patch']
        const req = {
            params: {
                _id: mem._id
            },
            token: {
                userId: 'th@k.es'
            }
        }
        const ret = await f(req)

        assert.isTrue(ret)
    })

    it('test simple not pass patch', async ()=>{
        
        const f = authTable['terapeuta']['tea:memorandum:patch']
        const req = {
            params: {
                _id: mem._id
            },
            token: {
                userId: 'none@k.es'
            }
        }
        const ret = await f(req)

        assert.isFalse(ret)
    })

    it('test simple pass post', async ()=>{
        
        const f = authTable['terapeuta']['tea:memorandum:post']
        const req = {
            body: {
                tea_id: tea._id
            },
            token: {
                userId: 'th@k.es'
            }
        }
        const ret = await f(req)

        assert.isTrue(ret)
    })

    it('test simple not pass post', async ()=>{
        
        const f = authTable['terapeuta']['tea:memorandum:post']
        const req = {
            body: {
                tea_id: tea._id
            },
            token: {
                userId: 'none@k.es'
            }
        }
        const ret = await f(req)

        assert.isFalse(ret)
    })
})