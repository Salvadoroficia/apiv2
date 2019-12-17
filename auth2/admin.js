const administrative = require('./administrative').administrativa
//const user = require('./user').user

module.exports = {
    'admin': {
        ...administrative,
        //...user,
    }
}