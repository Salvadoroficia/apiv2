const administrative = require('./administrative').administrativa
//const user = require('./user').user

module.exports = {
    'admin': {
        ...administrative,
        //...user,
        'tea:get': 'tea:get:byTherapist',
        'tea:getOne': 'tea:getOne:byTherapist',
    }
}