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
const { getUserAccess } = require('./user')

const uri = process.env.DB_URI || 'mongodb://localhost:27017/test'

const app = express()
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use('/api/protected', jwt({secret: process.env.SECRET, requestProperty: 'token'}))

app.use('/api/protected', async function(req, res, next){
    const email = req.token.userId
    const {timestamp, status} = await getUserAccess(email)

    if(status === 'active' && timestamp === req.token.timestamp){
        next()
    }else{
        res.status(400).json({error: 'token invalid or inactive user'})
        //next(new Error('error timestamp'))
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

/*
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
*/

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
/*
m2mApi({
    router,
    path: '/api/protected/m2m/xxx',
    permission: 'm2m:xxx',
    Model: TH,
    left: 't',
    right: 'h',
    auth,
    /*injection: function(method){
        return {path: 'm2m:xxx:' + method}
    }
})
*/
app.use(router);

app.use(function(err, req, res, next){
    console.log('error cazado', err)
    res.status(400).json({error: 'Error sin descripcion'})
})
// ##

if(process.env.NODE_ENV !== 'production')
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

