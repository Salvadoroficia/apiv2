const administrative = require('./administrative').administrativa
const user = require('./user').user

module.exports = {
    'terapeuta': {
        ...administrative,
        //...user,
        'tea:get': 'tea:get:byTherapist',
        'tea:getOne': 'tea:getOne:byTherapist',
        'tea:memorandum:post' : 'memorandum:post:ifTherapist',
        'tea:memorandum:patch' : 'memorandum:patch:ifOwner'
    }
}