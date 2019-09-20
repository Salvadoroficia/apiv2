const { assert } = require('chai')
const { User } = require('../models/user')
const { Coordinator } = require('../models/staff')
const bcrypt = require('bcryptjs')
const axios = require('axios')
const jwt = require('jsonwebtoken')
const qs = require('qs')

let _id = null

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

before(async ()=>{
    //const coordinator = new Coordinator({name: 'miguel', sede: 'murcia', email: 'miguel@alarcos.es'})
    //await coordinator.save()
})


describe('test suite for user', ()=>{
    it('test pass post compare', async ()=>{
        ret = await axios.post('http://localhost:3000/api/protected/user', 
            {
                name: 'miguel',
                email: 'miguel@alarcos.es',
                password: 'ssssh!',
                role: 'coordinadora',
                sede: 'murcia'
            },
            {
                headers: createHeader(),
            }
        )
        const u = await User.findById(ret.data._id)
        _id = ret.data._id
        let valid = await bcrypt.compare('ssssh!', u.password)
        assert.isTrue(valid)
    })

    it('test pass patch compare', async ()=>{
        await axios.patch('http://localhost:3000/api/protected/user/' + _id, 
            {
                password: 'ssssecret'
            },
            {
                headers: createHeader(),
            }
        )
        const u = await User.findById(_id)        
        let valid = await bcrypt.compare('ssssecret', u.password)
        assert.isTrue(valid)
    })

    it('test pass post login', async ()=>{
        ret = await axios.post('http://localhost:3000/api/login', 
            {
                email: 'miguel@alarcos.es',
                password: 'ssssecret'
            }
        )
        const decoded = jwt.verify(ret.data.jwt, 'secret')
        delete decoded.iat
        assert.deepEqual(decoded, {            
            userId: 'miguel@alarcos.es',
            role: 'coordinadora',
            name: 'miguel',
            sede: 'murcia'
        })
    })

    it('test not pass post login', async ()=>{
        ret = await axios.post('http://localhost:3000/api/login', 
            {
                email: 'miguel@alarcos.es',
                password: 'uf'
            }
        )        
        assert.deepEqual(ret.data, {error: 'password not valid'})
    })

    it('test get user not get password', async ()=>{
        ret = await axios.get('http://localhost:3000/api/protected/user/' + _id, 
        {
            headers: createHeader(),
            params: {
                fields: ['password']
            },
            paramsSerializer: params => {
                return qs.stringify(params)
            }
        }
        )        
        assert.isUndefined(ret.data.password)
    })

})