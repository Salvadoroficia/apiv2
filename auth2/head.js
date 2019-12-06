const therapist = require('./therapist').terapeuta

module.exports = {
    'terapeuta-jefa':{
        ...therapist,
        'tea:get' : 'tea:get'
    }
}