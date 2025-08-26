import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const ObjectId = Schema.ObjectId;

const TransactionSchema = new Schema(
  {
    userId: { type: ObjectId, required: true, ref: 'User' }, 
    storyId: { type: ObjectId, ref : 'Templates'  },
    bookName: { type: String, required: true },
    price: { type: Number, required: true },
    type:{type:String , enum: ['stripe', 'paypal']}
  },
  {
    timestamps: true, 
  }
);

const TransactionModel = mongoose.model('Transaction', TransactionSchema, 'Transactions');

export default TransactionModel;
