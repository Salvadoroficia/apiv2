const therapist = require('./therapist').terapeuta
const user = require('./user').user

module.exports = {
    'terapeuta-coordinadora/(?<sede>.*)':{
        ...therapist,
        ...user,
        'tea:get' : 'tea:get:bySede'
    }
}