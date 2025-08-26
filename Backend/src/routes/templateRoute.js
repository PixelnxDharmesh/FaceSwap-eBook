import { Router } from "express";
import middlewareModule from "../helper/middleware.js";
import templateController from "../controller/templateController.js";

let routes = Router()

let request = {
    post: {
        "/addTemplate": [middlewareModule.checkAuth, templateController.AddTemplate],
        // "/UpdateTemplate": [middlewareModule.checkAuth, templateController.UpdateTemplate],

        "/addTemplatePages/:id": [middlewareModule.checkAuth, templateController.AddTemplatePage],
        "/UpdateTemplatePage": [middlewareModule.checkAuth, templateController.UpdateTemplatePage],
        "/updatePageOrders": [middlewareModule.checkAuth, templateController.UpdatePageOrders],
        "/hidetemplates": [middlewareModule.checkAuth, templateController.HideTemplates]

    },
    get: {
        "/getTemplate": templateController.getAllTemplates,
        '/getTemplatesbyId/:id': templateController.getTemplateById, 
        "/getAdminTemplate": [middlewareModule.checkAuth,templateController.getAdminTemplates ],
        '/getTemplatePagebyId/:id': [middlewareModule.checkAuth,templateController.getTemplatePagebyId ],
    },
    put: {
        "/UpdateTemplate": [middlewareModule.checkAuth, templateController.UpdateTemplate],
    },
    delete: {
        "/deleteTemplate": [middlewareModule.checkAuth, templateController.deleteTemplate],
        "/deleteTemplatePage": [middlewareModule.checkAuth, templateController.deleteTemplatePage],

    }
}

for (const [method, handle] of Object.entries(request)) {
    for (const [path, handlePath] of Object.entries(handle)) {
        routes[method](path, ...(Array.isArray(handlePath) ? handlePath : [handlePath]));
    }
}

export default routes