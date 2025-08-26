import { Router } from "express";
import authController from "../controller/authController.js"
let routes = Router()

let request = {
    post: {
        "/register": authController.register,
        "/login": authController.login,
        '/socialLogin':authController.socialLogin,
        '/forgotPassword':authController.forgotPassword,
        '/resetPassword':authController.resetPassword  
    },
    get: {
    }
    // delete : {}
}

for (const [method, handle] of Object.entries(request)) {
    for (const [path, handlePath] of Object.entries(handle)) {
        routes[method](path, handlePath)
    }
}

export default routes