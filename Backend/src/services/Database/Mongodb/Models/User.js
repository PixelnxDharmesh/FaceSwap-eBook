import mongoose from 'mongoose';
const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const Sc = new Schema({
    name: { type: String },
    email: { type: String },
    password: { type: String },
    profilePic: { type: String },
    role: { type: String, default: 'user' },
    status: { type: Number, default: 0 },
    parentId: { type: ObjectId, ref: "users" },
    lastLogin: { type: Date },
    credit: { type: Number, default: 50 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    isDeleted: { type: Boolean, default: false },
});

const UserModel = mongoose.model('users', Sc);

export default UserModel;