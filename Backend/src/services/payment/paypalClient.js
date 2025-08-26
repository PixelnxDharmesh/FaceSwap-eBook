import * as paypal from "@paypal/checkout-server-sdk";
import PaymentKeysModel from "../Database/Mongodb/Models/PaymentKeys.js";
import dbService from "../Database/Mongodb/helper.js";

let client = null;

export const paypalClient = async () => {
  if (client) return client;

  const keys = await dbService.selectData({
    collection: PaymentKeysModel,
    findOne: true,
  });

  const clientId = keys?.paypal?.clientId;
  const clientSecret = keys?.paypal?.clientSecret;

  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials not found");
  }

  const environment = new paypal.core.SandboxEnvironment(clientId, clientSecret);
  client = new paypal.core.PayPalHttpClient(environment);

  return client;
};
