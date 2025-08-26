import comman from "../helper/common.js";
import { sendResponse } from "../helper/api.js";
import TemplateModel from "../services/Database/Mongodb/Models/Templates.js";
import dbService from "../services/Database/Mongodb/helper.js";
import AWSHelper from "../services/Aws/awsHelper.js"
import templatePageModel from "../services/Database/Mongodb/Models/TemplatesPages.js";
import path from "path"

const templateController = {}

templateController.AddTemplate = async (req, res) => {
  try {
    const { name, description, age, language, gender, genre, numberOfPages, price } = req.body;

    const existingTemplate = await dbService.selectData({
      collection: TemplateModel,
      where: { name: name.trim() },
      findOne: true
    });

    if (existingTemplate) {
      return sendResponse(res, 400, "Template already exists");
    }
    
    const newTemplate = await dbService.insertData({
      collection: TemplateModel,
      data: {
        name,
        description,
        age,
        language,
        gender,
        genre,
        numberOfPages,
        price,
      }
    });

    sendResponse(res, 200, "Template added successfully", newTemplate);
  } catch (error) {
    console.error("Error adding template:", error);
    sendResponse(res, 500, "Internal Server Error");
  }
}

templateController.AddTemplatePage = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, isFace } = req.body;

    const template = await dbService.selectData({
      collection: TemplateModel,
      where: { _id: id },
      findOne: true
    });

    if (!template) {
      return sendResponse(res, 404, "Template not found");
    }

    if (!req?.files?.url) {
      return sendResponse(res, 400, "Image is required");
    }

    if (!req?.files?.htmldata) {
      return sendResponse(res, 400, "HTML file is required");
    }

    const file = req.files.url;
    const ext = path.extname(file.name);
    const fname = "templatepages_" + Date.now() + ext;
    const remotepath = `templatespages/${fname}`;
    const s3Upload = await AWSHelper.uploadS3(file, remotepath, {
      ContentType: file.mimetype,
      ContentDisposition: "inline",
    });
    const imageUrl = s3Upload?.Location;

    const htmlContent = req.files.htmldata.data.toString();

    const lastPage = await dbService.selectData({
      collection: templatePageModel,
      where: { storyId: id, isDeleted: { $ne: true } },
      findOne: true,
      sort: "order=-1"
    });

    const nextOrder = lastPage ? lastPage.order + 1 : 1;

    const newPage = await dbService.insertData({
      collection: templatePageModel,
      data: {
        storyId: id,
        url: imageUrl,
        text,
        isFace,
        // pageData,
        htmldata: htmlContent,
        order: nextOrder,
      }
    });

    await dbService.updateData({
      collection: TemplateModel,
      where: { _id: id },
      data: { $inc: { numberOfPages: 1 } },
      limit: true
    });


    sendResponse(res, 200, "Template page added successfully", newPage);
  } catch (error) {
    console.error("Error adding template page:", error);
    sendResponse(res, 500, "Failed to Add Template Page");
  }
};

templateController.UpdatePageOrders = async (req, res) => {
  try {
    const { storyId, updates } = req.body;
    console.log(storyId, updates, "storyid and updatessssssssssss")

    await dbService.bulkUpdateData({
      collection: templatePageModel,
      updates: updates.map(({ id, order }) => ({
        where: { _id: id, storyId },
        update: { order }
      }))
    });
    sendResponse(res, 200, "Order updated successfully");
  } catch (err) {
    console.error(err);
    sendResponse(res, 500, "Order update failed");
  }
}

templateController.UpdateTemplate = async (req, res) => {
  try {
    const { templateId, name, description, age, language, gender, genre, numberOfPages, price } = req.body;

    if (!templateId) {
      return sendResponse(res, 400, "Template ID is required");
    }

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (description !== undefined) updateFields.description = description;
    if (age !== undefined) updateFields.age = age;
    if (language !== undefined) updateFields.language = language;
    if (gender !== undefined) updateFields.gender = gender;
    if (genre !== undefined) updateFields.genre = genre;
    if (numberOfPages !== undefined) updateFields.numberOfPages = numberOfPages;
    if (price !== undefined) updateFields.price = price;

    const updatedTemplate = await dbService.findOneAndUpdate({
      collection: TemplateModel,
      where: { _id: templateId },
      data: { $set: updateFields },
      options: { new: true }
    });

    if (!updatedTemplate) {
      return sendResponse(res, 404, "Template not found");
    }

    sendResponse(res, 200, "Template updated successfully", updatedTemplate);
  } catch (error) {
    console.error("Error updating template:", error);
    sendResponse(res, 500);
  }
};


templateController.UpdateTemplatePage = async (req, res) => {
  try {
    const { id,text, isFace } = req.body;

    const templatePage = await dbService.selectData({
      collection: templatePageModel,
      where: { _id: id },
      findOne: true
    });

    if (!templatePage) {
      return sendResponse(res, 404, "Template page not found");
    }


    let imageUrl = templatePage.url;
    const updateFields = {};

    if (req?.files?.url) {
      const file = req.files.url;
      const ext = path.extname(file.name);
      const fname = "templatepages_" + Date.now() + ext;
      const remotepath = `templatespages/${fname}`;

      const s3Upload = await AWSHelper.uploadS3(file, remotepath, {
        ContentType: file.mimetype,
        ContentDisposition: "inline",
      });

      imageUrl = s3Upload?.Location;
    }

    if (req?.files?.htmldata) {
      const htmlContent = req.files.htmldata.data.toString();
      updateFields.htmldata = htmlContent;
    }
    if (text !== undefined) updateFields.text = text;
    if (isFace !== undefined) updateFields.isFace = isFace;
    if (imageUrl) updateFields.url = imageUrl;
    updateFields.updatedAt = new Date();

    const updatedPage = await dbService.findOneAndUpdate({
      collection: templatePageModel,
      where: { _id: id },
      data: { $set: updateFields },
      options: { new: true }
    });

    if (!updatedPage) {
      return sendResponse(res, 404, "Failed to update template page");
    }

    sendResponse(res, 200, "Template page updated successfully", updatedPage);

  } catch (error) {
    console.error("Error updating template page:", error);
    sendResponse(res, 500, "Internal Server Error");
  }
};

templateController.getAllTemplates = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const basePipeline = [
      {
        $lookup: {
          from: "Templates",
          localField: "storyId",
          foreignField: "_id",
          as: "templateInfo"
        }
      },
      { $unwind: "$templateInfo" },
      {
        $match: {
           isDeleted: { $ne: true }, 
          "templateInfo.isDeleted": { $ne: true },
          "templateInfo.isHidden": { $ne: true }
        }
      },
      { $sort: { storyId: -1, order: 1 } },
      {
        $group: {
          _id: "$storyId",
          firstPage: { $first: "$$ROOT" }
        }
      },
      { $replaceWith: "$firstPage" },
      {
        $project: {
          _id: "$templateInfo._id",
          name: { $ifNull: ["$templateInfo.name", "demo"] },
          htmldata: 1,
          url: 1,
          storyId: 1
        }
      },
      { $sort: { _id: -1 } }
    ];

    const templates = await dbService.aggregateData({
      collection: templatePageModel,
      aggregateCnd: [...basePipeline, { $skip: skip }, { $limit: limit }]
    });

    const countData = await dbService.aggregateData({
      collection: templatePageModel,
      aggregateCnd: [...basePipeline, { $count: "total" }]
    });

    const totalCount = countData[0]?.total || 0;
    const totalPages = Math.ceil(totalCount / limit);

    sendResponse(res, 200, "Templates fetched successfully", {
      page,
      limit,
      totalPages,
      totalCount,
      data: templates
    });

  } catch (error) {
    console.log(error);
    sendResponse(res, 500);
  }
};

templateController.getAdminTemplates = async (req, res) => {
  try {
    const currentUser = req.vsuser;
    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied");
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    
    const totalCount = await dbService.countData({
      collection: TemplateModel,
      where: { isDeleted: { $ne: true } }
    });
    const totalPages = Math.ceil(totalCount / limit);
    
    const templates = await dbService.selectData({
      collection: TemplateModel,
      skip,
      limit,
      where: { isDeleted: { $ne: true } },
      sort: 'date=-1'
    });

    sendResponse(res, 200, "Templates fetched successfully", {   page,
      limit,
      totalPages,
      totalCount,data: templates });
  } catch (error) {
    console.error(error);
    sendResponse(res, 500, "Something went wrong");
  }
};


templateController.getTemplateById = async (req, res) => {
  try {
    const { id } = req.params;

    const template = await dbService.selectData({
      collection: TemplateModel,
      where: { _id: id },
      findOne: true
    })

    if (!template) {
      return sendResponse(res, 404, "Template not found");
    }

    const pages = await dbService.selectData({
      collection: templatePageModel,
      where: { storyId: template._id, isDeleted: { $ne: true } },
      sort: "order=1",
      limit: 0
    })

    const responseData = {
      ...template._doc,
      pages,
    };
    sendResponse(res, 200, "Template and pages fetched successfully", responseData);
  } catch (error) {
    sendResponse(res, 500);
  }
};

templateController.getTemplatePagebyId = async (req, res) => {
  try {
    const { id } = req.params;

    const templatePage = await dbService.selectData({
      collection: templatePageModel,
      where: { _id: id },
      findOne: true
    })

    if (!templatePage) {
      return sendResponse(res, 404, "templatePage not found");
    } else {

      return sendResponse(res, 200, "Template Page fetched successfully", templatePage);
    }

  } catch (error) {
    sendResponse(res, 500);
  }

}

templateController.deleteTemplate = async (req, res) => {
  try {
    const currentUser = req.vsuser;
    const { id } = req.body;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied. Only admin can delete users.");
    }

    if (!id) {
      return sendResponse(res, 400, "Template ID is required.");
    }

    const deletedUser = await dbService.findOneAndUpdate({
      collection: TemplateModel,
      where: { _id: id, isDeleted: { $ne: true } },
      data: {
        $set: {
          isDeleted: true,
        }
      }
    });

    if (!deletedUser) {
      return sendResponse(res, 404, "Template not found or already deleted.");
    }

    return sendResponse(res, 200, "Template deleted successfully.");
  } catch (error) {
    return sendResponse(res, 500);
  }
};

templateController.deleteTemplatePage = async (req, res) => {
  try {
    const currentUser = req.vsuser;
    const { id } = req.body;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied. Only admin can delete users.");
    }

    if (!id) {
      return sendResponse(res, 400, "Template page ID is required.");
    }

    const deletedUser = await dbService.findOneAndUpdate({
      collection: templatePageModel,
      where: { _id: id, isDeleted: { $ne: true } },
      data: {
        $set: {
          isDeleted: true,
        }
      }
    });

    await dbService.updateData({
      collection: TemplateModel,
      where: { _id: deletedUser.storyId },
      data: { $inc: { numberOfPages: -1 } },
      limit: true
    });

    if (!deletedUser) {
      return sendResponse(res, 404, "Template page not found or already deleted.");
    }

    return sendResponse(res, 200, "Template page deleted successfully.");
  } catch (error) {
    return sendResponse(res, 500);
  }
}

templateController.HideTemplates = async (req, res) => {
  try {
    const currentUser = req.vsuser;
    const { id, status } = req.body;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied. Only admin can update templates.");
    }
    let valid = comman.validateData({ id, status }, {
      id: {
        type: "string",
      },
      status: {
        type: "boolean",
      },
    });

    if (Object.keys(valid).length != 0) {
      sendResponse(res, 400, valid);
      return;
    }


    const updatedTemplate = await dbService.findOneAndUpdate({
      collection: TemplateModel,
      where: { _id: id },
      data: {
        $set: {
          isHidden: status
        }
      }
    });

    if (!updatedTemplate) {
      return sendResponse(res, 404, "Template not found.");
    }

    const action = status ? "hidden from" : "made visible to";
    return sendResponse(res, 200, `Template successfully ${action} users.`);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, "Internal Server Error");
  }
};

export default templateController