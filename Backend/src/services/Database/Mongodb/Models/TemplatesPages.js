import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const Sc = new Schema({
    storyId: { type: ObjectId , ref : 'Templates' },
    isFace: { type: Boolean },
    url: { type: String },
    order:{type:Number},
    text: { type: String }, 
    htmldata: { type: String },
    isDeleted: { type: Boolean, default: false },
});

const templatePageModel = mongoose.model('Templatespages', Sc, 'Templatespages');

export default templatePageModel;