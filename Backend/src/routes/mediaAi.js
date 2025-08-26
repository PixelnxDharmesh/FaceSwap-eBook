import { Router } from "express";
import EbookMedia from "../controller/ebookController.js"
import middlewareModule from "../helper/middleware.js";
let routes = Router()

let request = {
    post: {
        "/createStory": EbookMedia.createStory,
        "/createPdf": EbookMedia.createPdf,
        "/createBook":  [middlewareModule.checkAuth,EbookMedia.createBook ]
    },
    get: {
        "/getAllStoryPages": EbookMedia.getAllStoryPages,
        "/getStoryPage": EbookMedia.getStoryPage,
        '/getUserbooks':[middlewareModule.checkAuth,EbookMedia.getUserBooks],
        '/userPurchasedBook':[middlewareModule.checkAuth,EbookMedia.UserPurchasedBook]



    }
    // delete : {}
}

for (const [method, handle] of Object.entries(request)) {
    for (const [path, handlePath] of Object.entries(handle)) {
        routes[method](path, handlePath)
    }
}

export default routes