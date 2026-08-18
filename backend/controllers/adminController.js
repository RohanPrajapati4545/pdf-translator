const userSchema = require('./../models/userSchema')
  
//get all users
const getAllUsers = async (req, res) => {
    try {
        const data = await userSchema.find().select("-password")
        if (!data.length) {
            return res.status(400).json({ msg: 'No user found' })
        }
        res.status(200).json(data)
    }
    catch (error) {
        res.status(500).json({ msg: 'Internal Server Error' })
    }
} 
module.exports = { getAllUsers }