const jwt = require('jsonwebtoken')

function createHeader(){
    let token = {
        userId: 'th@k.es',
        name: 'terapeuta',
        role: 'terapeuta'
    }
    token = jwt.sign(token, 'secret')
    console.log(token)
}

createHeader()