const mongoose = require('mongoose')
const uri = 'mongodb://localhost:27017/test'

before(async () => {  
    await mongoose.connect(uri, {useNewUrlParser: true})
    await mongoose.connection.db.dropDatabase('test')
})

after(async ()=>{
    await mongoose.connection.close()
})