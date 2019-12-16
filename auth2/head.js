const therapist = require('./therapist').terapeuta
const user = require('./user').user

module.exports = {
    'terapeuta-jefa':{
        ...therapist,
        ...user,
        'tea:get' : 'tea:get'
    }
}