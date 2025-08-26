import express from 'express';
import cors from 'cors'
import ebookRoutes from './src/routes/mediaAi.js'
import authRoutes from './src/routes/authRoute.js'
import userRoutes from './src/routes/userRoute.js'
import templateRoutes from './src/routes/templateRoute.js'
import paymentRoutes from './src/routes/paymentRoutes.js'
import adminRoutes from './src/routes/adminRoutes.js'

import 'dotenv/config'
import connectdb from "./src/services/Database/Mongodb/connection.js"
import fileUpload from 'express-fileupload';
import bodyParser from 'body-parser'
import path from "path"
const __dirname = path.resolve();

const app = express();
await connectdb()


// parse application/x-www-form-urlencoded
// app.use(bodyParser.urlencoded())

// parse application/json
app.use(bodyParser.json())

app.use("/public", express.static(path.join(__dirname, 'public')));

// parse application/json
app.use(cors());
app.use(fileUpload());
// for api logs
app.use((req, res, next) => {
   console.log("method ", req.method, req.url)
   next()
})
// public folder
app.use('/api', ebookRoutes);
app.use('/api', authRoutes);
app.use('/api', userRoutes);
app.use('/api',templateRoutes )
app.use('/api',paymentRoutes )
app.use('/api',adminRoutes )




app.listen(process.env.PORT, () => {
   console.log("server is running ")
});
