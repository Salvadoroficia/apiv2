const { User } = require('./models/user')
const moize = require('moize').default;

const getUserAccess = moize(async function(email){
    const {timestamp, status} = await User.findOne({email}, 'timestamp status', {lean: true})
    return {timestamp, status}
})

function removeAccess(email){
    getUserAccess.remove([email])
}

async function updateUser(email, body){
    await User.updateOne({email}, body)
    removeAccess(email)
}

module.exports = {
    getUserAccess,
    updateUser,
    removeAccess
}