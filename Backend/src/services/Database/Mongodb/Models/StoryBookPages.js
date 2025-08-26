import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const Sc = new Schema({
    taskId: { type: String },
    isProcess: { type: Boolean },
    status: { type: String },
    storyId: { type: ObjectId , ref : 'Templates' },
    isFace: { type: Boolean },
    userId: { type: ObjectId ,ref:'users'},
    url: { type: String },
    swappedImage: { type: String },
    text: { type: String },
    pageData: { type: Object },
    htmldata: { type: String }
});

const StoryBookModel = mongoose.model('StoryBook_Pages', Sc);

export default StoryBookModel;