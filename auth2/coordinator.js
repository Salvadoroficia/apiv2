const therapist = require('./therapist').terapeuta

module.exports = {
    'terapeuta-coordinadora/(?<sede>.*)':{
        ...therapist,
        'tea:get' : 'tea:get:bySede'
    }
}