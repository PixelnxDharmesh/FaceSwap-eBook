import { Router } from "express";
import PaymentController from "../controller/paymentController.js";
import middlewareModule from "../helper/middleware.js";

let routes = Router()

let request = {
    post: {

        "/add-payment-keys":  [middlewareModule.checkAuth, PaymentController.addPaymentKeys],    
        "/stripe-payment-intent":  [middlewareModule.checkAuth,PaymentController.CreateStripePayment],


        "/add-transaction":[middlewareModule.checkAuth, PaymentController.addTransaction ],

        "/create-paypal-order":[middlewareModule.checkAuth,PaymentController.createPaypalOrder ],
        "/capture-paypal-order":[middlewareModule.checkAuth,PaymentController.capturePaypalOrder ]

    },
    get: {
       "/Get-Payment-key": [middlewareModule.checkAuth, PaymentController.getAllPaymentKeys],
    },
    put:{

    }
    // delete : {}
}

for (const [method, handle] of Object.entries(request)) {
    for (const [path, handlePath] of Object.entries(handle)) {
     routes[method](path, ...(Array.isArray(handlePath) ? handlePath : [handlePath]));
    }
}

export default routes