const therapist = require('./therapist')
const coordinator = require('./coordinator')
const head = require('./head')
const administrative = require('./administrative')
const user = require('./user')

module.exports = {
    ...therapist,
    ...coordinator,
    ...head,
    ...administrative,
    ...user
}