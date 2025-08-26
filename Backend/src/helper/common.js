import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PDFDocument } from 'pdf-lib';
import fs from "fs/promises";
let comman = {
  encrypt: async (password) => {
    return await bcrypt.hashSync(password, 10);
  },

  comparePassword: (plainPass, hashword, callback) => {
    bcrypt.compare(plainPass, hashword, function (err, isPasswordMatch) {
      return err == null ? callback(null, isPasswordMatch) : callback(err);
    });
  },

  generateStrongPassword: (minLength = 5, isSpeal = true) => {
    let passList = [
      "abcdefghijklmnopqrstuvwxyz", //lower case
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ", //upper case
      "0123456789", //numbers
    ];

    if (isSpeal) {
      passList.push("!@#$%^&*()_+{}:\"<>?|[];',./`~");
    }

    var password = "";
    let j = 0;
    for (let i = 0; i <= minLength; i++) {
      let t = passList[j];
      password += t[Math.floor(Math.random() * t.length)];
      j = j >= passList.length - 1 ? 0 : j + 1;
    }

    return password;
  },

  getUniqueId: (pre) => {
    return `${pre}-${Math.random()
      .toString(36)
      .slice(-2)
      .toUpperCase()}-${Date.now()}`;
  },

  slugify: (Text) => {
    return Text.toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");
  },

  getExtensionFromUrl: (url) => {
    return url.split(/[#?]/)[0].split(".").pop().trim();
  },

  objectToQuery: (d) => {
    var str = [];
    for (var p in d) {
      str.push(encodeURIComponent(p) + "=" + encodeURIComponent(d[p] || ""));
    }
    return str.join("&");
  },

  ucFirst: (str) => {
    return str.replace(/(^\w|\s\w)/g, (m) => m.toUpperCase());
  },

  manageJwtToken: (checkUser) => {
    return new Promise(async (resolve, reject) => {
      let token = jwt.sign(
        {
          userId: checkUser._id,
          role: checkUser.role,
          email: checkUser.email,
          parentId: checkUser?.parentId || null,
          currentBrandId: checkUser?.currentBrandId || null,
        },
        process.env.TOKEN_SECRET,
        {
          expiresIn: process.env.TOKEN_LIFE,
        }
      );
      resolve(token);
    });
  },

  encryptSupportScript: (id) => {
    const crypto = require("crypto");
    let cipher = crypto.createCipher("aes-256-cbc", "d6F3Efeq");
    let crypted = cipher.update(id, "utf8", "hex");
    crypted += cipher.final("hex");
    return crypted;
  },

  validateData: (input, validateFields) => {
    const message = {};
    if (validateFields) {
      try {
        Object.keys(validateFields).forEach((field) => {
          const fieldValue = input?.[field];
          let type = validateFields?.[field]?.type;
          if (input && !input.hasOwnProperty(field)) {
            message[field] = field + ` is Require.`;
          } else if (typeof fieldValue != type && type != "array") {
            message[field] = field + ` type Should be ${type}.`;
          } else if (!Array.isArray(fieldValue) && type == "array") {
            message[field] = field + `fieldValue Should be array .`;
          } else if (type == "object") {
            if (Object.keys(fieldValue).length == 0) {
              message[field] = field + `fieldValue Should be not empty .`;
            }
          } else {
            if (type == "array") {
              if (fieldValue.length == 0) {
                message[field] = field + `fieldValue Should be not empty .`;
              }
            }
          }
        });
      } catch (e) {
        message["body"] = "body is Require"
      }

    } else {
      message["body"] = "body is Require"
    }

    return message;
  },

  mergePdf: async (pdfBuffers, id) => {
    const mergedPdf = await PDFDocument.create();
    for (const pdfBytes of pdfBuffers) {
      const pdf = await PDFDocument.load(pdfBytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach(p => mergedPdf.addPage(p));
    }
    const finalPdfBytes = await mergedPdf.save();
    await fs.writeFile('public/' + id + '.pdf', finalPdfBytes);
  },

  replaceTagsHtml: (tags, html) => {
    for (const [] of Object.entries(tags)) {
      html = html.replace
    }
  }

};

export default comman