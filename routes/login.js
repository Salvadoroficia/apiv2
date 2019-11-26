var express = require('express')
const { Staff, Therapist} = require('../models/staff')
const { User } = require('../models/user')
const bcrypt = require('bcryptjs')
const jwtToken = require('jsonwebtoken')

const router = express.Router()

router.post('/', async function(req, res){
    const email = req.body.email
    const password = req.body.password
    const user = await User.findOne({email}, 'password discriminator status', {lean: true})
    if(!user){
        return res.json({error: 'user not found'})
    }
    if(user.status !== 'active'){
        return res.json({error: 'user is not active'})
    }
    const valid = await bcrypt.compare(password, user.password)
    if(valid){
        let token = {
            userId: email,
        }
        let therapistId = null
        if(user.discriminator === 'terapeuta'){
            const t = await Therapist.findOne({email}, 'name sede isCoordinator', {lean: true})
            token.sede = t.sede
            token.name = t.name
            token.therapistId = t._id
            therapistId = t._id
            if(t.isCoordinator){
                token.role = 'coordinadora'
            }else{
                token.role = 'terapeuta'
            }
        }else{
            const base = await Staff.findOne({email}, 'name role', {lean: true})
            token.name = base.name
            token.role = base.role
        }
        const role = token.role
        token = await jwtToken.sign(token, process.env.SECRET)
        return res.json({jwt: token, role, name: user.name, email, therapistId})
    }else{
        return res.json({error: 'password not valid'})
    }
})

module.exports = router