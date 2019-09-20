var express = require('express')
const cors = require('cors')
var bodyParser = require('body-parser')
const jwt = require('express-jwt')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const jwtToken = require('jsonwebtoken')
const { createApi, m2mApi } = require('./restify')
const { A, TH } = require('./model')
const { Memorandum } = require('./models/memorandum')
const { TEA } = require('./models/tea')
//const { Staff, Coordinator} = require('./models/staff')
const { User } = require('./models/user')
const { auth } = require('./auth')

const uri = process.env.DB_URI || 'mongodb://localhost:27017/test'

const app = express()
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use('/api/protected', jwt({secret: process.env.SECRET, requestProperty: 'token'}))

const router = express.Router();

router.get('/api/test', async function(req, res){
    res.json({ok: true})
})

const querySchema = {
    a: {
        type: RegExp
      },
    limit: {max: 100}
}

createApi({
    router,
    auth,
    path: '/api/protected/a',
    Model: A,
    preWrite: (req) => {
        req.body.c = 54321
        req.body.author = req.restify.userId
    },
    querySchema,
    injection: function(method){
        return {path: 'user:memorandum:' + method}
    }
})


const queryMemorandumSchema = {
    tea_id: {
        type: String
    },
    dateInit: {
        type: Date,
        paths: ['date'],
        operator: '$gte'
    },
    dateEnd: {
        type: Date,
        paths: ['date'],
        operator: '$lte'
    },
    //limit: {max: 20}
}

createApi({
    router,
    auth,
    path: '/api/protected/memorandum',
    Model: Memorandum,
    required: ['tea_id'],
    preWrite: (req) => {
        if(Array.isArray(req.body)){
            for(let v of req.body){
                v.author = req.restify.name
                v.userId = req.restify.userId
            }
        }else{
            req.body.author = req.restify.name
            req.body.userId = req.restify.userId
        }
    },
    querySchema: queryMemorandumSchema,
    injection: function(method){
        return {path: 'user:memorandum:' + method}
    }
})

createApi({
    router,
    auth,
    path: '/api/protected/tea',
    Model: TEA,
    querySchema: {surname: {type: RegExp}},
    injection: function(method){
        return {path: 'tea:' + method}
    }
})

createApi({
    router,
    auth,
    path: '/api/protected/user',
    Model: User,
    querySchema: {},
    injection: function(method){
        return {path: 'user:' + method}
    },
    private: ['password'],
    async preWrite(req){
        const password = req.body.password
        if(password){
            const salt = await bcrypt.genSalt(10)
            const hash = await bcrypt.hash(password, salt)
            req.body.password = hash
        }
    }
})

app.post('/api/login', async function(req, res){
    const email = req.body.email
    const password = req.body.password
    const user = await User.findOne({email}, 'password role name sede', {lean: true})
    if(!user){
        return res.json({error: 'user not found'})
    }
    const valid = await bcrypt.compare(password, user.password)
    if(valid){
        let token = {
            userId: email,
            role: user.role,
            name: user.name,
            sede: user.sede
        }
        /*if(user.role === 'coordinadora'){
            const staff = await Coordinator.findOne({email}, 'name sede', {lean: true})
            token.sede = staff.sede
            token.name = staff.name
        }else{
            const base = await Staff.findOne({email}, 'name', {lean: true})
            token.name = base.name
        }*/
        token = await jwtToken.sign(token, process.env.SECRET)
        return res.json({jwt: token, role: user.role, name: user.name})
    }else{
        return res.json({error: 'password not valid'})
    }
})

m2mApi({
    router,
    path: '/api/protected/m2m/xxx',
    Model: TH,
    left: 't',
    right: 'h',
    auth,
    injection: function(method){
        return {path: 'm2m:xxx:' + method}
    }
})

app.use(router);

app.use(function(err, req, res, next){
    console.log('error cazado', err)
    res.status(400).json({error: err})
})
// ##

mongoose.set('debug', true) 
mongoose.connect(uri, {useNewUrlParser: true})
const db = mongoose.connection
db.on('error', console.error.bind(console, 'connection error:'))
db.once('open', function() {
  console.log('we are connected!')

  const port = process.env.PORT || 3000

  app.listen(port, function() {
      console.log(process.env.NODE_ENV)
      console.log("Express server listening on port " + port);
  })
  
})

