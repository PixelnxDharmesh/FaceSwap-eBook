import { Router } from "express";
import userController from "../controller/userController.js";
import middlewareModule from "../helper/middleware.js";

let routes = Router()

let request = {
    post: {
        "/updateProfile": [middlewareModule.checkAuth, userController.updateProfileDetails],
        "/addUser": [middlewareModule.checkAuth, userController.addUsers],
        "/updateUser": [middlewareModule.checkAuth, userController.updateUser],

    },
    get: {
        "/listUsers": [middlewareModule.checkAuth, userController.userList],
    },
    delete : {
       "/deleteUser": [middlewareModule.checkAuth, userController.deleteUser],
    }
}

for (const [method, handle] of Object.entries(request)) {
    for (const [path, handlePath] of Object.entries(handle)) {
     routes[method](path, ...(Array.isArray(handlePath) ? handlePath : [handlePath]));
    }
}

export default routes