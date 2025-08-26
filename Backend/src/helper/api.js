import axios from "axios";
import nodemailer from 'nodemailer'
import dotenv from "dotenv";
dotenv.config();

export const callApi = async ({
    url,
    method = 'GET',
    headers = {},
    params = {},
    data = {},
    isFormData = false,
    timeout = 10000,
}) => {
    try {
        let requestData = data;
        const finalHeaders = { ...headers };

        if (isFormData && data && typeof data === 'object') {
            const form = new FormData();
            for (const key in data) {
                form.append(key, data[key]);
            }
            requestData = form;
            Object.assign(finalHeaders, form.getHeaders());
        }

        if (!isFormData && method !== 'GET') {
            finalHeaders['Content-Type'] = finalHeaders['Content-Type'] || 'application/json';
        }

        const config = {
            url,
            method,
            headers: finalHeaders,
            params,
            data: method !== 'GET' ? requestData : {},
            timeout,
        };
        const response = await axios(config);
        return response.data;
    } catch (error) {
        console.error(`API call failed: ${method} ${url}`, error);
        throw error.response?.data || error.message;
    }
};

export const sendResponse = (res, code, msg = null, data = undefined) => {
    const messagelist = {
        201: "created",
        200: "",
        204: "Resource Not Found",
        400: "Bad Request",
        401: "Unauthorized",
        403: "Forbidden",
        404: "Not Found",
        500: "Internal Server Error",
    };
    let tstatus = [200, 201]
    const message = msg || messagelist[code];
    return res.status(code).json({
        status: tstatus.includes(code),
        message: message,
        data,
    });
}
export const sendMailUsingSMTP = (params = {}) => {
  return new Promise((resolve, reject) => {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: false,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    transporter.sendMail({
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
    }, (err, info) => {
      if (err) return reject(err);
      resolve(info);
    });
  });
};
