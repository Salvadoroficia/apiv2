var express = require('express')
//const { Staff, Therapist} = require('../models/staff')
const { User } = require('../models/user')
const bcrypt = require('bcryptjs')
const jwtToken = require('jsonwebtoken')
const { updateUser } = require('../user')

const router = express.Router()

router.post('/', async function(req, res){//poner try catch
    const email = req.body.email
    const password = req.body.password
    const user = await User.findOne({email}, 'password sede name role therapistId status', {lean: true})
    if(!user){
        return res.json({error: 'user not found'})
    }
    if(user.status !== 'active'){
        return res.json({error: 'user is not active'})
    }
    const valid = await bcrypt.compare(password, user.password)
    if(valid){
        let token = {
            _id: user._id,
            email: email,
            sede: user.sede,
            name: user.name,
            role: user.role,
            timestamp: + new Date(),
            therapistId: user.therapistId
        }
        //let therapistId = user.therapistId
        /*if(user.discriminator === 'terapeuta'){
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
        }*/
        updateUser(email, {timestamp: token.timestamp})
        //user.timestamp = token.timestamp
        //await user.save()
        token = await jwtToken.sign(token, process.env.SECRET)
        //user.save()
        return res.json({_id: user._id, jwt: token, role: user.role, name: user.name, email, therapistId: user.therapistId})
    }else{
        return res.json({error: 'password not valid'})
    }
})

module.exports = router