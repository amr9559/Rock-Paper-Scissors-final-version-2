
// const asyncWrapper = require('../middleware/async')
// const room = require('../models/room')
// const getRoom = asyncWrapper(async (req, res) => {
//     const Room = await room.findOne({roomId : req.params.roomId}).lean(); // learn() to get plain JS object and make object more fast and efficient
//     if(!Room){
//         return res.status(404).json({msg : 'Room not found'})
//     }
//     res.json(room);
// })
// module.exports = { getRoom };
const asyncWrapper = require('../middleware/async');
const Room = require('../models/room');

const getRoom = asyncWrapper(async (req, res) => {
    const room = await Room.findOne({ roomId: req.params.roomId }).lean(); // .lean() للحصول على كائن JS عادي
    if (!room) {
        return res.status(404).json({ msg: 'Room not found' });
    }
    res.json(room); // إرسال بيانات الغرفة الصحيحة
});

module.exports = { getRoom };
