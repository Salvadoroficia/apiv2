const { assert } = require('chai')
const { User } = require('../models/user')
const axios = require('axios')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { Memorandum } = require('../models/memorandum')
const { Therapist } = require('../models/staff')
const { TEA } = require('../models/tea')
const { authTable } = require('../auth')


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

describe('test suite for therapist', ()=>{
    it('test pass create therapist', async ()=>{
        ret = await axios.post('http://localhost:3000/api/protected/therapist', 
            {
                name: 'miguel',
                email: 'th@k.es',
                sede: 'murcia',
                isCoordinator: false
            },
            {
                headers: createHeader(),
            }
        )
        const u = await User.findOne({email: 'th@k.es'})
        assert.equal(u.status, 'pendingVerification')
    })

    it('test not pass post login', async ()=>{
        ret = await axios.post('http://localhost:3000/api/login', 
            {
                email: 'th@k.es',
                password: 'uf'
            }
        )        
        assert.deepEqual(ret.data, {error: 'user is not active'})
    })

    it('test pass post login', async ()=>{
        const u = await User.findOne({email: 'th@k.es'})

        const salt = await bcrypt.genSalt(10)
        const hash = await bcrypt.hash('ssssecret', salt)
        u.password = hash
        u.status = 'active'
        await u.save()

        ret = await axios.post('http://localhost:3000/api/login', 
            {
                email: 'th@k.es',
                password: 'ssssecret'
            }
        )
        const therapistId = ret.data.therapistId
        const decoded = jwt.verify(ret.data.jwt, 'secret')
        delete decoded.iat
        assert.deepEqual(decoded, {            
            userId: 'th@k.es',
            role: 'terapeuta',
            therapistId,
            name: 'miguel',
            sede: 'murcia'
        })
    })

})

describe('suite path user:memorandum, terapeuta', ()=>{

    let mem = null
    let tea = null
    let therapist = null

    before(async ()=>{
        therapist = await Therapist.findOne({email: 'th@k.es'})
        tea = new TEA({name: 'miguel', sede: 'murcia', therapists: [therapist._id]})
        await tea.save()
        mem = new Memorandum({tea_id: tea._id,
                            userId: 'th@k.es',
                            therapistId: therapist._id,
                            author: 'th@k.es', 
                            text: 'texto1'
                            })
        await mem.save()

        tea = new TEA({name: 'diego', sede: 'murcia', therapists: [therapist._id]})
        await tea.save()
    })


    it('test simple pass get', async ()=>{
        const f = authTable['terapeuta']['tea:memorandum:get']
        const req = {
            query: {
                tea_id: tea._id
            },
            token: {
                //userId: 'th@k.es'
                therapistId: therapist._id + ''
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
                //userId: 'none@k.es'
                therapistId: null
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
                //userId: 'th@k.es'
                therapistId: therapist._id + ''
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
                //userId: 'none@k.es'
                therapistId: null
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
                //userId: 'th@k.es'
                therapistId: therapist._id + ''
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
                //userId: 'none@k.es'
                therapistId: null
            }
        }
        const ret = await f(req)

        assert.isFalse(ret)
    })
})