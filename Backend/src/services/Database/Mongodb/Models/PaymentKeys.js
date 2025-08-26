import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const PaymentKeysSchema = new Schema({
  stripe: {
    publishableKey: { type: String },
    secretKey: { type: String },
  },
  paypal: {
    clientId: { type: String },
    clientSecret: { type: String },
  }
});

const PaymentKeysModel = mongoose.model('PaymentKeys', PaymentKeysSchema, 'PaymentKeys');

export default PaymentKeysModel;