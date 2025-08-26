import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const Sc = new Schema({
  pageList: { type: Array },
  date: { type: Date, default: Date.now() },
  userId: { type: String },
  name: { type: String },
  age: { type: Number },
  language: { type: String },
  gender: { type: String, enum: ['male', 'female'] },
  Images: { type: Array },
  storyId: { type: ObjectId, ref : 'Templates'  },
  isPaid:{type:String,default:'false'}
});

const StoryBook = mongoose.model('StoryBook', Sc);

export default StoryBook;