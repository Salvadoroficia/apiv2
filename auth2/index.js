const therapist = require('./therapist')
const coordinator = require('./coordinator')
const head = require('./head')
const administrative = require('./administrative')

module.exports = {
    ...therapist,
    ...coordinator,
    ...head,
    ...administrative
}