const jwt = require('jsonwebtoken')

function createHeader(){
    let token = {
        userId: 'coord@k.es',
        name: 'miguel',
        role: 'jefa',
        sede: 'cartagena'
    }
    token = jwt.sign(token, 'secret')
    console.log(token)
}

createHeader()