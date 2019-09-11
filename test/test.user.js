const { assert } = require('chai')
const { User } = require('../models/user')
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

describe('test suite for user', ()=>{
    it('test pass post compare', async ()=>{
        ret = await axios.post('http://localhost:3000/api/protected/user', 
            {
                email: 'miguel@alarcos.es',
                password: 'ssssh!',
                role: 'xxx'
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
        assert.deepEqual(ret.data.role, 'xxx')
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