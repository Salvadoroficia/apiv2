var express = require('express')
const cors = require('cors')
var bodyParser = require('body-parser')
const jwt = require('express-jwt')
const mongoose = require('mongoose')
const aRoute = require('./routes/a')
const loginRoute = require('./routes/login')
const therapistRoute = require('./routes/therapist')
const memorandumRoute = require('./routes/memorandum')
const teaRoute = require('./routes/tea')
const parentRoute = require('./routes/parent')
const employeeRoute = require('./routes/employee')
const userRoute = require('./routes/user')
const { getUserAccess } = require('./user')
const { errorHandler } = require('querymen')
const { log } = require('./models/log')
const { createAdminIfNotExists } = require('./models/user')

const uri = process.env.DB_URI || 'mongodb://localhost:27017/test'

const app = express()
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use('/api/protected', jwt({secret: process.env.SECRET, requestProperty: 'token'}))

app.use('/api/protected', async function(req, res, next){
    const email = req.token.email
    try{
        const {timestamp, status} = await getUserAccess(email)

        if(status === 'active' && timestamp === req.token.timestamp){
            next()
        }else{
            log({
                email,
                msg: 'token invalid or inactive user'
            })  
            res.status(400).json({error: 'token invalid or inactive user'})
        }
    }catch(err){
        console.log(err)
        log({
            email,
            error: err,
            msg: 'Error while checking token'
        })  
        res.status(400).json({error: 'Error while checking token'})
    }
})

const router = express.Router();

router.get('/api/test', async function(req, res){
    res.json({ok: true})
})

app.use(aRoute)
app.use(memorandumRoute)
app.use(teaRoute)
app.use(therapistRoute)
app.use(parentRoute)
app.use(employeeRoute)
app.use(userRoute)

/*
app.post('/api/change-password/:_id', async function(req, res){
    let password = req.body.password
    const salt = await bcrypt.genSalt(10)
    password = await bcrypt.hash(password, salt)
    const token = await Token.findById(req.params._id)
    const userId = token.userId
    await User.updateOne({_id: userId}, {password, status: 'active'})
})*/

app.use('/api/login', loginRoute)
app.use(router)

// error handlers

app.use(errorHandler())

app.use(function (err, req, res, next) {
    if (err.name === 'UnauthorizedError') {
        log({
            error: err,
            msg: 'invalid token'
        })
        res.status(401).json({error: 'invalid token'})
    }else{
        next(err)
    }
})

app.use(function(err, req, res, next){
    if(err.code === 'EmailAlreadyInUse'){
        return res.status(400).json({error: 'Email ya en uso'})    
    }
    console.log('error cazado', err)
    log({
        error: err,
        msg: 'error'
    })
    res.status(400).json({error: 'Error'})
})
// ##

if(process.env.NODE_ENV !== 'production')
    mongoose.set('debug', true) 
    
mongoose.connect(uri, {useNewUrlParser: true, useCreateIndex: true})
const db = mongoose.connection
db.on('error', console.error.bind(console, 'connection error:'))
db.once('open', function() {
  console.log('we are connected!')
  createAdminIfNotExists()
  const port = process.env.PORT || 3000

  app.listen(port, function() {
      console.log(process.env.NODE_ENV)
      console.log("Express server listening on port " + port);
  })
  
})

