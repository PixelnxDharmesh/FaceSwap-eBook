import { sendResponse } from "../helper/api.js";
import dbService from "../services/Database/Mongodb/helper.js";
import comman from "../helper/common.js";
import userModel from "../services/Database/Mongodb/Models/User.js";
import { sendMailUsingSMTP } from "../helper/api.js";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from 'google-auth-library';
import fetch from "node-fetch";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

let authController = {}

authController.login = async (req, res) => {
    try {
        let valid = comman.validateData(req.body, {
            email: {
                type: "string"
            },
            password: {
                type: "string"
            }
        })

        if (Object.keys(valid).length != 0) {
            sendResponse(res, 400, valid)
            return
        }
        let { email, password } = req.body
        let checkUser = await dbService.selectData({
            collection: userModel,
            findOne: true,
            where: { email },
        })
        if (checkUser) {
            if (checkUser.parentId) {
                let parentUser = await dbService.selectData({
                    collection: userModel,
                    findOne: true,
                    where: { _id: checkUser.parentId },
                })
                if (!parentUser.status) {
                    sendResponse(res, 403, "Your account is in-active, please contact to admin.");
                    return
                }
            }
            if (checkUser.isDeleted) {
                sendResponse(res, 422, valid)
            } else if (!checkUser.status) {
                sendResponse(res, 403, "Your account is in-active, please contact to admin.");
            } else {
                comman.comparePassword(password, checkUser.password, (err, isMatch) => {//login with real password
                    if (isMatch) {
                        manageLoginToken({ req, res, email, password, rememberMe: false, checkUser });
                    } else {
                        sendResponse(res, 401, "Invalid credentials.");
                    }
                });
            }

        } else {
            sendResponse(res, 401, "Invalid credentials.");
        }


    } catch (e) {
        console.log(e)
        sendResponse(res, 500, "Something went wrong.");
    }
}

authController.socialLogin = async (req, res) => {
  try {
    const { type, token } = req.body;

    if (!type || !token) {
      return sendResponse(res, 400, "type and token are required.");
    }

    let email, name, picture;

    if (type === "google") {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
      picture = payload.picture;
    } else if (type === "facebook") {
      const fbRes = await fetch(
        `https://graph.facebook.com/me?access_token=${token}&fields=id,name,email,picture`
      );
      const fbData = await fbRes.json();
      if (!fbData || !fbData.email) {
        return sendResponse(res, 400, "Invalid Facebook token or missing email.");
      }
      email = fbData.email;
      name = fbData.name;
      picture = fbData.picture?.data?.url || "";
    } else {
      return sendResponse(res, 400, "Unsupported type.");
    }

    if (!email) {
      return sendResponse(res, 400, "Email not found in social profile.");
    }

    let checkUser = await dbService.selectData({
      collection: userModel,
      findOne: true,
      where: { email },
    });

    if (!checkUser) {
      const newUserData = {
        name,
        email,
        profilePic: picture,
        status: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const insertResult = await dbService.insertData({
        collection: userModel,
        data: newUserData,
      });

      checkUser = insertResult._id
        ? { ...newUserData, _id: insertResult._id }
        : null;

      if (!checkUser) {
        return sendResponse(res, 500, `Failed to create ${type} user.`);
      }
    }

    if (checkUser.isDeleted) {
      return sendResponse(res, 403, "Your account is deleted.");
    }

    if (!checkUser.status) {
      return sendResponse(res, 403, "Your account is inactive.");
    }

    manageLoginToken({ req, res, email: checkUser.email, password: "", rememberMe: false, checkUser });

  } catch (err) {
    console.error(`${req.body.type} login failed:`, err);
    sendResponse(res, 401, `Invalid ${req.body.type} token.`);
  }
};


authController.register = async (req, res) => {
    try {
        let { name, email, password } = req.body;
        console.log(name, email, password, "name, email, password");

        let valid = comman.validateData(req.body, {
            name: { type: "string" },
            email: { type: "string" },
            password: { type: "string" }
        });

        if (Object.keys(valid).length != 0) {
            return sendResponse(res, 400, valid);
        }

        email = email.toLowerCase();

        let result = await dbService.selectData({
            collection: userModel,
            findOne: true,
            where: { email }
        });

        if (result) {
            return sendResponse(res, 409, "User already exists.");
        }

        let verificationToken = comman.generateStrongPassword(10, false);
        const hashedPassword = await comman.encrypt(password);

        const insertResult = await dbService.insertData({
            collection: userModel,
            data: {
                name,
                email,
                verificationToken,
                password: hashedPassword,
                status: 1
            }
        });

        const checkUser = { _id: insertResult._id, name, email, role: "user", status: 1 };

        manageLoginToken({ req, res, email, password, rememberMe: false, checkUser });

    } catch (e) {
        console.log(e);
        sendResponse(res, 500, "Something went wrong.");
    }
};


let manageLoginToken = ({ res, email, password, rememberMe = false, checkUser }) => {
    dbService.updateData({
        collection: userModel,
        limit: 1,
        where: { email },
        data: {
            $set: { lastLogin: new Date() },
            $unset: { tempPassword: 1 },
        }
    }).then(async upd => {
        if (rememberMe) {
            res.cookie("email", email);
            res.cookie("password", password);
        }

        var token = await comman.manageJwtToken(checkUser);

        let isCamp = true;
        if (checkUser.role == 'user') {
            isCamp = false;
        }

        let authData = {
            token: token,
            userId: checkUser._id,
            role: checkUser.role,
            email,
            name: checkUser.name,
            profilePic: checkUser.profilePic,
        };
        sendResponse(res, 200, "You are successfully logged in.", authData);

    });
}

authController.forgotPassword = async (req, res) => {
    try {
        let valid = comman.validateData(req.body, {
            email: { type: "string" }
        });

        if (Object.keys(valid).length !== 0) {
            return sendResponse(res, 400, valid);
        }

        const email = req.body.email.toLowerCase().trim();

        const user = await dbService.selectData({
            collection: userModel,
            findOne: true,
            where: { email: { $regex: `^${email}$`, $options: "i" } },
        });

        if (!user) {
            return sendResponse(res, 404, "Email Not Found");
        }

        const token = jwt.sign({ userId: user._id, email: user.email }, process.env.TOKEN_SECRET, {
            expiresIn: "10m",
        });

        const resetURL = `${process.env.FRONTEND_URL}resetPassword?token=${token}`;
        const filePath = path.resolve(__dirname, "../templates/forgot-password.txt");
        console.log("Looking for template at:", filePath);

        fs.readFile(filePath, "utf8", async (err, htmlTemplate) => {
            if (err) {
                console.error("Template read error:", err);
                return sendResponse(res, 500, "Failed to load email template.");
            }
            console.log(htmlTemplate, "yeyeey")

            const htmlToSend = htmlTemplate
                .replace("{reset_url}", resetURL)
                .replace("{member_name}", user.name || "User")
                .replace("{site_title}", process.env.SITE_TITLE);

            try {
                await sendMailUsingSMTP({
                    to: user.email,
                    subject: `Reset Your Password - ${process.env.SITE_TITLE}`,
                    html: htmlToSend,
                });

                return sendResponse(res, 200, "If an account exists, a reset link will be sent.");
            } catch (e) {
                console.error("Email send failed:", e);
                return sendResponse(res, 500);
            }
        });
    } catch (e) {
        console.error(e);
        return sendResponse(res, 500);
    }
};

authController.resetPassword = async (req, res) => {
    try {
        let valid = comman.validateData(req.body, {
            password: { type: "string" },
            //   userid: { type: "string" }
        });

        if (Object.keys(valid).length !== 0) {
            return sendResponse(res, 400, valid);
        }

        const userPassword = req.body.password.trim();
        // const userid = req.body.userid;
        const decoded = jwt.verify(req.body.token, process.env.TOKEN_SECRET);
        const userid = decoded.userId;

        const user = await dbService.selectData({
            collection: userModel,
            findOne: true,
            where: { _id: userid }
        });

        if (!user) {
            return sendResponse(res, 400, "This reset token is invalid or has expired.");
        }

        const hashedPassword = await comman.encrypt(userPassword);

        await dbService.updateData({
            collection: userModel,
            where: { _id: userid },
            data: {
                $set: { password: hashedPassword }
            }
        });

        return sendResponse(res, 200, "Your password has been changed successfully.");
    } catch (error) {
        console.error(error);
        return sendResponse(res, 500, "Something went wrong.");
    }
};






export default authController