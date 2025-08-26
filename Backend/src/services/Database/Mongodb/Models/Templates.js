import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const Sc = new Schema({
  name: { type: String, required: true },
  description: { type: String },
  age: { type: String },
  language: { type: String },
  gender: { type: String, enum: ['male', 'female'] },
  genre: { type: String },
  numberOfPages: { type: Number, default: 0 },
  price: { type: Number, default: 0 },
  isHidden: { type: Boolean, default: true },
  date: { type: Date, default: Date.now },
  isDeleted: { type: Boolean, default: false },
});

const TemplateModel = mongoose.model('Templates', Sc, 'Templates');

export default TemplateModel;