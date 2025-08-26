import UserModel from "../services/Database/Mongodb/Models/User.js";
import comman from "../helper/common.js";
import { sendResponse } from "../helper/api.js";
import bcrypt from "bcrypt";
import dbService from "../services/Database/Mongodb/helper.js";

const userController = {}

userController.updateProfileDetails = async (req, res) => {
try {
    const currentUser = req.vsuser;
    const { name, password, confirmPassword } = req.body;

    const valid = comman.validateData(req.body, {
      name: { type: "string"},
      password: { type: "string"},
      confirmPassword: { type: "string"}
    });

    if (Object.keys(valid).length !== 0) {
      sendResponse(res, 400, valid);
      return;
    }

    if (password && password !== confirmPassword) {
      sendResponse(res, 400, "Password and Confirm Password do not match");
      return;
    }

    const updateFields = {};
    if (name) updateFields.name = name;
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateFields.password = hashedPassword;
    }
    updateFields.updatedAt = new Date();

    const updatedUser = await dbService.findOneAndUpdate({
      collection: UserModel,
      where: { _id: currentUser._id },
      data: { $set: updateFields }
    });

    if (!updatedUser) {
      sendResponse(res, 404, "User not found");
      return;
    }

    const { password: omit, ...userDetails } = updatedUser._doc || updatedUser;

    sendResponse(res, 200, "Profile updated successfully", { user: userDetails });

  } catch (e) {
    console.log("Profile update error:", e);
    sendResponse(res, 500);
  }
};

userController.userList = async (req, res) => {
  const currentUser = req.vsuser;
  if (currentUser.role !== 'admin') {
    return sendResponse(res, 403, "Access denied. Only admin can view user list.");
  }

  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    
     const Condition = { isDeleted: { $ne: true },role: { $ne: 'admin' } };

    const [users, totalUsers] = await Promise.all([
      dbService.selectData({
        collection: UserModel,
        keys: '-password',
        page,
        limit,
        sort: "createdAt=-1",
         where: Condition
      }),
      dbService.countData({
        collection: UserModel,
         where: Condition
      })
    ]);

    const totalPages = Math.ceil(totalUsers / limit);

    sendResponse(res, 200, "User list fetched successfully!", {
      users,
      page,
      limit,
      totalUsers,
      totalPages
    });
  } catch (e) {
    console.error("Error fetching user list:", e);
    sendResponse(res, 500, "Something went wrong.");
  }
};

userController.addUsers = async (req, res) => {
      try {
        let { name,role, email, password,confirmPassword  } = req.body;
        console.log(name, email, password,role,confirmPassword , "name, email, password,role");

        let valid = comman.validateData(req.body, {
            name: { type: "string" },
            email: { type: "string" },
            password: { type: "string" },
            role: { type: "string" },

        });

        if (Object.keys(valid).length != 0) {
            return sendResponse(res, 400, valid);
        }
          if (password !== confirmPassword) {
      return sendResponse(res, 400, "Password and confirm password do not match.");
    }

        email = email.toLowerCase();

        let result = await dbService.selectData({
            collection: UserModel,
            findOne: true,
            where: { email }
        });

        if (result) {
            return sendResponse(res, 409, "User already exists.");
        }
        const hashedPassword = await comman.encrypt(password);

        const insertResult = await dbService.insertData({
            collection: UserModel,
            data: {
                name,
                email,
                role,
                password: hashedPassword,
                status: 1
            }
        });
 sendResponse(res, 200, "User added Successfully.",insertResult);

    } catch (e) {
        console.log(e);
        sendResponse(res, 500, "Something went wrong.");
    }
}

userController.updateUser = async (req, res) => {
  try {

    const currentUser = req.vsuser;
    const { id ,name, role, status, password, confirmPassword } = req.body;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied. Only admin can update users.");
    }

    if (!id) {
      return sendResponse(res, 400, "User ID is required to update user.");
    }

    if (password && password !== confirmPassword) {
      return sendResponse(res, 400, "Password and Confirm Password do not match.");
    }

    const updateFields = {};
    if (name) updateFields.name = name;
    if (role) updateFields.role = role;
    if (typeof status !== "undefined") updateFields.status = status;
    if (password) {
      const hashedPassword = await comman.encrypt(password); 
      updateFields.password = hashedPassword;
    }
    updateFields.updatedAt = new Date();

    const updatedUser = await dbService.findOneAndUpdate({
      collection: UserModel,
      where: { _id: id },
      data: { $set: updateFields }
    });

    if (!updatedUser) {
      return sendResponse(res, 404, "User not found.");
    }

    const { password: omit, ...userDetails } = updatedUser._doc || updatedUser;

    sendResponse(res, 200, "User updated successfully.", { user: userDetails });
  } catch (e) {
    sendResponse(res, 500);
  }
};

userController.deleteUser = async (req, res) => {
  try {
    const currentUser = req.vsuser;
    const { id } = req.body;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied. Only admin can delete users.");
    }

    if (!id) {
      return sendResponse(res, 400, "User ID is required.");
    }

    const deletedUser = await dbService.findOneAndUpdate({
      collection: UserModel,
      where: { _id: id, isDeleted: { $ne: true } },
      data: {
        $set: {
          isDeleted: true,
        }
      }
    });

    if (!deletedUser) {
      return sendResponse(res, 404, "User not found or already deleted.");
    }

    return sendResponse(res, 200, "User deleted successfully.");
  } catch (error) {
    return sendResponse(res, 500);
  }
};



export default userController