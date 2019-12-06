const administrative = require('./administrative').administrativa

module.exports = {
    'terapeuta': {
        ...administrative,
        'tea:get': 'tea:get:byTherapist',
        'tea:getOne': 'tea:getOne:byTherapist',
        'tea:memorandum:post' : 'memorandum:post:ifTherapist',
        'tea:memorandum:patch' : 'memorandum:patch:ifOwner'
    }
}