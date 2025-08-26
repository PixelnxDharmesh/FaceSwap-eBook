import jwt, { decode } from "jsonwebtoken";
import UserModel from "../services/Database/Mongodb/Models/User.js";

const API = {};

API.getUserByJwt = (token) => {
  return new Promise((resolve, reject) => {
    let decoded = jwt.verify(token, process.env.TOKEN_SECRET);
    UserModel
      .findOne({ _id: decoded.userId })
      .then((user) => {
        resolve(user);
      })
      .catch(reject);
  });
};




export default API;
