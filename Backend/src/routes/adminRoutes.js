import { Router } from "express";
import middlewareModule from "../helper/middleware.js";
import adminController from "../controller/adminController.js";

let routes = Router()

let request = {
    post: {
        // "/addTemplate": [middlewareModule.checkAuth, adminController.AddTemplate],

    },
    get: {
       "/getDashboardData": [middlewareModule.checkAuth, adminController.GetDashboardData],
       "/getLatestbooks":[middlewareModule.checkAuth, adminController.GetLatestbooks]
    },
    put: {
    }
    // delete : {}
}

for (const [method, handle] of Object.entries(request)) {
    for (const [path, handlePath] of Object.entries(handle)) {
        routes[method](path, ...(Array.isArray(handlePath) ? handlePath : [handlePath]));
    }
}

export default routes