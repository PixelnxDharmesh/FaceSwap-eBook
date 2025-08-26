import mongoose from 'mongoose';

const connectdb = () => {
  return new Promise((resolve, rej) => {
    mongoose.connect(process.env.DB_URL)
      .then(() => {
        console.log('Connected!')
        resolve()
      }, (error) => {
        console.log({ error })
        setTimeout(() => {
          console.log('connecting ')
          resolve(connectdb())
        }, 5000);
      });
  })

}

export default connectdb