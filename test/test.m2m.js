const { assert } = require('chai')
const { T, H, TH } = require('../model')
const axios = require('axios')
const jwt = require('jsonwebtoken')

function createHeader(){
    let token = {
        userId: 'coord@k.es',
        role: 'jefa',
        sede: 'cartagena'
    }
    token = jwt.sign(token, 'secret')
    return {
        Authorization: "Bearer " + token
    }
}

let t = null
let h1 = null
let h2 = null
let th1 = null
let th2 = null

before(async ()=>{
    //await mongoose.connect(uri, {useNewUrlParser: true})
    //await mongoose.connection.db.dropDatabase('test')

    let toDelete = null

    t = new T({x: 'miguel'})
    await t.save()
    h1 = new H({x: '111'})
    await h1.save()
    h2 = new H({x: '222'})
    await h2.save()
    h3 = new H({x: '333'})
    await h3.save()

    th1 = new TH({t: t._id, h: h1._id})
    await th1.save()
    th2 = new TH({t: t._id, h: h2._id})
    await th2.save()
})

after(async ()=>{
    //await mongoose.connection.close()
})

describe.skip('suite get post delete', ()=>{
    it('test get', async ()=>{
        ret = await axios.get('http://localhost:3000/api/protected/m2m/xxx/right/' + t._id + '/?fields=x',       
        {
            headers: createHeader()
        })
        assert.deepEqual(ret.data.map(x=>{
            return x.x
        }), ['111', '222'])
    })

    it('test get left', async ()=>{
        ret = await axios.get('http://localhost:3000/api/protected/m2m/xxx/left/' + h1._id + '/?fields=x',       
        {
            headers: createHeader()
        })
        assert.deepEqual(ret.data.map(x=>{
            return x.x
        }), ['miguel'])
    })

    it('test post', async ()=>{
        const ret = await axios.post('http://localhost:3000/api/protected/m2m/xxx', {
            t: t._id,
            h: h3._id
        },        
        {
            headers: createHeader()
        })
        toDelete = ret.data._id
        const m = await TH.findById(ret.data._id)
        assert.equal(m.t + '', t._id + '')
        assert.equal(m.h + '', h3._id + '')
    })

    it('test delete', async ()=>{
        await axios.delete('http://localhost:3000/api/protected/m2m/xxx/' + toDelete,
        {
            headers: createHeader()
        })
        const m = await TH.findById(toDelete)
        assert.isNull(m)
    })
})
