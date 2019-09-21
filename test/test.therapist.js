const { assert } = require('chai')
const { User } = require('../models/user')
const axios = require('axios')
const jwt = require('jsonwebtoken')
const qs = require('qs')
const bcrypt = require('bcryptjs')

/*
const mongoose = require('mongoose')
const uri = 'mongodb://localhost:27017/test'

before(async () => {  
    await mongoose.connect(uri, {useNewUrlParser: true})
    await mongoose.connection.db.dropDatabase('test')
})

after(async ()=>{
    await mongoose.connection.close()
})
*/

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
                email: 'miguel2@alarcos.es',
                role: 'coordinadora',
                sede: 'murcia',
                isCoordinator: true
            },
            {
                headers: createHeader(),
            }
        )
        const u = await User.findOne({email: 'miguel2@alarcos.es'})
        assert.equal(u.status, 'pendingVerification')
    })

    it('test not pass post login', async ()=>{
        ret = await axios.post('http://localhost:3000/api/login', 
            {
                email: 'miguel2@alarcos.es',
                password: 'uf'
            }
        )        
        assert.deepEqual(ret.data, {error: 'user is not active'})
    })

    it('test pass post login', async ()=>{
        const u = await User.findOne({email: 'miguel2@alarcos.es'})

        const salt = await bcrypt.genSalt(10)
        const hash = await bcrypt.hash('ssssecret', salt)
        u.password = hash
        u.status = 'active'
        await u.save()

        ret = await axios.post('http://localhost:3000/api/login', 
            {
                email: 'miguel2@alarcos.es',
                password: 'ssssecret'
            }
        )
        const decoded = jwt.verify(ret.data.jwt, 'secret')
        delete decoded.iat
        assert.deepEqual(decoded, {            
            userId: 'miguel2@alarcos.es',
            role: 'coordinadora',
            name: 'miguel',
            sede: 'murcia'
        })
    })

})