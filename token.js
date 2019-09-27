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

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ0aEBrLmVzIiwic2VkZSI6Im11cmNpYSIsIm5hbWUiOiJtaWd1ZWwiLCJyb2xlIjoidGVyYXBldXRhIiwiaWF0IjoxNTY5NDk5NDQ0fQ.3QEuoeS_Bs7Za-ylfkzmr6AqQCEzWtQhQ5L0EQU1qGU"
const decoded = jwt.decode(token)
console.log(decoded)