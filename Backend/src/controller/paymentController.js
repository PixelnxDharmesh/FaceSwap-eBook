
import Stripe from "stripe";
import PaymentkeysModel from "../services/Database/Mongodb/Models/PaymentKeys.js";
import dbService from "../services/Database/Mongodb/helper.js";
import { paypalClient } from "../services/payment/paypalClient.js";
import { sendResponse } from "../helper/api.js";
import StoryBook from "../services/Database/Mongodb/Models/StoryBook.js";
// import * as paypal from "@paypal/checkout-server-sdk";
import TransactionModel from "../services/Database/Mongodb/Models/Transaction.js";
import PaymentKeysModel from "../services/Database/Mongodb/Models/PaymentKeys.js";

import paypal from "@paypal/checkout-server-sdk";
const PaymentController = {}



PaymentController.addPaymentKeys = async (req, res) => {
  try {
    const currentUser = req.vsuser;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access Denied");
    }

    const { stripe, paypal } = req.body;

    if (
      (!stripe || !stripe.publishableKey || !stripe.secretKey) &&
      (!paypal || !paypal.clientId || !paypal.clientSecret)
    ) {
      return sendResponse(res, 400, "At least one valid payment method (Stripe or PayPal) is required");
    }

    const updateData = {};
    if (stripe) {
      updateData["stripe"] = {
        publishableKey: stripe.publishableKey,
        secretKey: stripe.secretKey,
      };
    }
    if (paypal) {
      updateData["paypal"] = {
        clientId: paypal.clientId,
        clientSecret: paypal.clientSecret,
      };
    }

    const result = await dbService.findOneAndUpdate({
      collection: PaymentKeysModel,
      where: {},
      data: { $set: updateData },
    });

    if (!result) {
      const inserted = await dbService.insertData({
        collection: PaymentKeysModel,
        data: updateData,
      });
      return sendResponse(res, 201, "Payment keys added", inserted);
    }

    return sendResponse(res, 200, "Payment keys updated", result);
  } catch (err) {
    console.error("Add/Update Payment Keys Error:", err);
    return sendResponse(res, 500);
  }
};

PaymentController.getAllPaymentKeys = async (req, res) => {
  try {
    const settings = await dbService.selectData({
      collection: PaymentKeysModel,
      findOne: true,
    });

    if (!settings) {
      return sendResponse(res, 404, "Payment keys not found");
    }
        const safeKeys = {
      stripe: {
        publishableKey: settings.stripe?.publishableKey || null,
      },
      paypal: {
        clientId: settings.paypal?.clientId || null,
      },
    };
   

    return sendResponse(res, 200, "Payment keys found", safeKeys);
  } catch (error) {
    console.error("Error fetching payment keys:", error);
    return sendResponse(res, 500);
  }
};

PaymentController.CreateStripePayment = async (req, res) => {
     try {
       const currentUser = req.vsuser;
    const { amount, currency = "usd" } = req.body;
       if (!currentUser || !amount) {
      return sendResponse(res, 400, "Invalid user or amount");
    }

    const settings = await dbService.selectData({
      collection: PaymentkeysModel,
      findOne: true,
    });

    if (!settings) {
      return sendResponse(res, 404, "Stripe keys not found");
    }

    const stripe = new Stripe(settings.stripe.secretKey);

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
    });
   return sendResponse(res, 200, "Success", { clientSecret: paymentIntent.client_secret });

  } catch (err) {
    console.error("Stripe error:", err);
      return sendResponse(res, 500, "Failed to create PaymentIntent");
  }
}

PaymentController.addTransaction = async (req, res) => {
  const currentUser = req.vsuser;

  try {
    const { storyId,bookName, price, type } = req.body;

    if (!storyId||!bookName || !price || !type) {
      return sendResponse(res, 400, "Missing required fields");
    }

    const result = await dbService.insertData({
      collection: TransactionModel,
      data: {
        userId: currentUser._id,
        storyId,
        bookName,
        price,
        type
      }
    });
    if (storyId) {
      await dbService.updateData({
        collection: StoryBook,
        where: { storyId: storyId,userId:currentUser._id },
        data: { isPaid: true }
      });
    }

    return sendResponse(res, 200, "Transaction recorded successfully", result);
  } catch (err) {
    console.error("Transaction error:", err);
    return sendResponse(res, 500, "Failed to record transaction");
  }
};

PaymentController.createPaypalOrder = async (req, res) => {
  try {
    const currentUser = req.vsuser;
    const { amount } = req.body;
// console.log(currentUser,amount,)
    if (!currentUser || !amount) {
      return sendResponse(res, 400, "Invalid user or amount");
    }
  const client = await paypalClient();

   const request = new paypal.orders.OrdersCreateRequest(); 
    request.headers["prefer"] = "return=representation";
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: amount.toString(),
          },
        },
      ],
    });

    const order = await client.execute(request);
    return sendResponse(res, 200, "Order created", { orderID: order.result.id });

    // return sendResponse(res, 200, "Order created", { orderID });
  } catch (err) {
    console.error("PayPal Create Order Error:", err);
    return sendResponse(res, 500, "Failed to create PayPal order");
  }
};

PaymentController.capturePaypalOrder = async(req,res) =>{
    try {
    const { orderID } = req.body;

    if (!orderID) {
      return sendResponse(res, 400, "Order ID is required");
    }
   const client = await paypalClient(); 
   const request = new paypal.orders.OrdersCaptureRequest(orderID); 
    request.requestBody({}); 

    const capture = await client.execute(request); 
    const status = capture.result.status;
    console.log(status,"status")
    console.log(capture,"sss")

    if (status === "COMPLETED") {
      const payer = capture.result.payer;
      return sendResponse(res, 200, "Payment captured", { status });
    } else {
      return sendResponse(res, 400, "Payment not completed", { status });
    }
  } catch (err) {
    console.error("PayPal Capture Error:", err);
   
}
}

export default PaymentController