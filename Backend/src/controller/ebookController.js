import { sendResponse } from "../helper/api.js"
import dbService from "../services/Database/Mongodb/helper.js"
import StoryBookModel from "../services/Database/Mongodb/Models/StoryBook.js"
import StoryBookPagesModel from "../services/Database/Mongodb/Models/StoryBookPages.js"
import templatePageModel from "../services/Database/Mongodb/Models/TemplatesPages.js"
import { faceSwapCreateTask, getTaskStatus } from "../services/ThirdPartyApi/piApi.js"
import puppeteer from 'puppeteer';
import comman from "../helper/common.js"
import AWSHelper from "../services/Aws/awsHelper.js"
import TemplateModel from "../services/Database/Mongodb/Models/Templates.js"
import path from "path"

const EbookMedia = {}

EbookMedia.createStory = async (req, res) => {
    const currentUser = req.vsuser;
    try {
        let { storyId, name } = req.body   //template id(name, age, gender language)

        let valid = comman.validateData({ name, storyId }, {
            name: {
                type: "string",
            },
            storyId: {
                type: "string",
            },
        });

        if (Object.keys(valid).length != 0) {
            sendResponse(res, 400, valid);
            return;
        }

        if (!req?.files?.image) {
            sendResponse(res, 400, "Image is Require");
            return;
        }

        let storydata = await dbService.selectData({
            collection: TemplateModel,
            where: { _id: storyId },
            findOne: true
        })

        if (!storydata) {
            sendResponse(res, 400, "Template is not exits.");
            return;
        }

        let data = {}
        let file = req.files.image
        let ext = path.extname(file.name);
        let fname = "File_" + Date.now() + ext;
        let remotepath = `ebookstory/` + fname;
        let f1 = await AWSHelper.uploadS3(file, remotepath, {});
        let Images = [f1?.Location]

        let storydat = await dbService.insertData({
            collection: StoryBookModel,
            data: { storyId: storyId, name: name, Images: Images, userId: currentUser },
        })

        if (storydat) {
            let storyPages = await dbService.selectData({
                collection: templatePageModel,
                where: { storyId: storydata._id },
                limit: 5
            })

            console.log({})
            for (let index = 0; index < storyPages.length; index++) {
                const element = storyPages[index];
                delete element._doc._id
                let t1 = {}
                try {
                    // let data = await faceSwapCreateTask(element.url, storydat.Images[0], 5, index)
                    t1 = {
                        taskId: data.task_id,
                        isProcess: true,
                        status: "pending",
                        ...element._doc,
                        storyId: storydat._id,
                        text: name
                    }
                    await dbService.insertData({
                        collection: StoryBookPagesModel,
                        data: t1,
                    })

                } catch (e) {
                    t1 = {
                        isProcess: false,
                        status: "fail",
                        ...element,
                        storyId: storydat._id
                    }
                }
                // console.log({ t1 })


            }
        }

        sendResponse(res, 201, "story is creating . ", { data: storydat })



    } catch (e) {
        console.log({ e })
        sendResponse(res, 500)
    }
}

EbookMedia.getStoryPage = async (req, res) => {
    try {
        let storyPages = await dbService.selectData({
            collection: StoryBookPagesModel,
            where: { taskId: req.query.taskId },
            limit: 1,
            findOne: true
        })

        if (!storyPages) {
            return sendResponse(res, 404, "story is creating.");
        }

        if (storyPages) {
            if (storyPages?.isProcess) {
                let resultData = await getTaskStatus(req.query.taskId)
                console.log(resultData?.data)
                if (resultData?.code == 200 && resultData?.data.status == "completed") {
                    let t1 = {
                        isProcess: false,
                        status: resultData.data.status,
                        swappedImage: resultData.data.output?.image_url
                    }
                    await dbService.updateData({
                        collection: StoryBookPagesModel,
                        where: { taskId: req.query.taskId },
                        data: t1
                    })
                    return sendResponse(res, 200, "", { ...storyPages._doc, ...t1 })
                }
            }
            sendResponse(res, 200, "", storyPages)
        }
    } catch (e) {
        console.log({ e })
        sendResponse(res, 500)
    }
}

EbookMedia.createPdf = async (req, res) => {
    try {
        let storyId = req?.body?.storyId
        let valid = comman.validateData({ storyId }, {
            storyId: {
                type: "string",
            },
        });

        if (Object.keys(valid).length != 0) {
            sendResponse(res, 400, valid);
            return;
        }
        let storydata = await dbService.selectData({
            collection: StoryBookModel,
            where: { _id: storyId },
            findOne: true
        })
        console.log([storydata])
        if (storydata) {
            let checkProcess = await dbService.selectData({
                collection: StoryBookPagesModel,
                where: { storyId: storydata._id, isProcess: true },
                limit: 1,
            })
            if (false) {
                return sendResponse(res, 400, "Pdf Cant Created Be page in Process. ")
            }
            let storyPages = await dbService.selectData({
                collection: StoryBookPagesModel,
                where: { storyId: storydata._id },
                limit: 5,
            })
            console.log(storydata._id, "storydata._idstorydata._id")
            const browser = await puppeteer.launch({ headless: false });
            const page = await browser.newPage();

            const pdfBuffers = [];

            for (const html of storyPages) {
                console.log(html.url, "url")
                let htmldata = html.htmldata.replaceAll("{{name}}", html.text)
                htmldata = htmldata.replaceAll("{{image}}", html.swappedImage)
                await page.setContent(htmldata, { waitUntil: 'networkidle0' });
                const pdf = await page.pdf({
                    // format: "A4",
                    height: "1024px",
                    width: "1024px",
                    printBackground: true
                });
                pdfBuffers.push(pdf);
            }
            await comman.mergePdf(pdfBuffers, storyId)


            await browser.close();
            sendResponse(res, 201, "story is creating . ")
        } else {
            sendResponse(res, 404)
        }


    } catch (e) {
        console.log(e)
        sendResponse(res, 500)
    }
}

EbookMedia.getAllStoryPages = async (req, res) => {
    let storyPages = await dbService.selectData({
        collection: StoryBookPagesModel,
        where: { storyId: req.query.storyId },
        limit: 5
    })
    sendResponse(res, 200, "", storyPages)

}

EbookMedia.createBook = async (req, res) => {
    const currentUser = req.vsuser;

    try {
        let { storyId, name, age, gender, language } = req.body

        let valid = comman.validateData({ name, storyId }, {
            name: {
                type: "string",
            },
            storyId: {
                type: "string",
            },
        });

        if (Object.keys(valid).length != 0) {
            sendResponse(res, 400, valid);
            return;
        }

        if (!req?.files?.image) {
            sendResponse(res, 400, "Image is Require");
            return;
        }

        let storydata = await dbService.selectData({
            collection: TemplateModel,
            where: { _id: storyId },
            findOne: true
        })

        if (!storydata) {
            sendResponse(res, 400, "Template is not exits.");
            return;
        }

        let data = {}
        let file = req.files.image
        let ext = path.extname(file.name);
        let fname = "File_" + Date.now() + ext;
        let remotepath = `ebookstory/` + fname;
        let f1 = await AWSHelper.uploadS3(file, remotepath, {
            ContentType: file.mimetype,
            ContentDisposition: "inline",
        });
        let Images = [f1?.Location]

        let storydat = await dbService.insertData({
            collection: StoryBookModel,
            data: {
                storyId,
                name,
                Images,
                userId: currentUser?._id,
                age,
                gender,
                language,
                date: Date.now()
            },
        })
        return sendResponse(res, 200, "Story Book created successfully", storydat)
    } catch (err) {
        console.log(err)
        return sendResponse(res, 500)
    }
}

EbookMedia.getUserBooks = async (req, res) => {
    try {
        let { userId, page = 1, limit = 10 } = req.query;

        if (!userId) {
            const currentUser = req.vsuser;
            userId = currentUser._id.toString();
        }

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        const totalCountAgg = await dbService.aggregateData({
            collection: StoryBookModel,
            aggregateCnd: [
                { $match: { userId } },
                { $count: "total" }
            ]
        });
        const totalCount = totalCountAgg[0]?.total || 0;
        const totalPages = Math.ceil(totalCount / limit);

        const Books = await dbService.aggregateData({
            collection: StoryBookModel,
            aggregateCnd: [
                { $match: { userId } },

                {
                    $lookup: {
                        from: "Templates",
                        localField: "storyId",
                        foreignField: "_id",
                        as: "storyId"
                    }
                },
                {
                    $unwind: {
                        path: "$storyId",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "Templatespages",  // yha par baad m storybookpage model ka nam aayega...
                        let: { sid: "$storyId._id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: { $eq: ["$storyId", "$$sid"] },
                                    isDeleted: { $ne: true }
                                }
                            },
                            { $sort: { order: 1 } },
                            { $limit: 1 }
                        ],
                        as: "firstPage"
                    }
                },
                {
                    $unwind: {
                        path: "$firstPage",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $replaceRoot: {
                        newRoot: {
                            $mergeObjects: [
                                "$$ROOT",
                                {
                                    storyId: "$storyId",
                                    firstPage: "$firstPage"
                                }
                            ]
                        }
                    }
                },
                { $sort: { date: -1 } },
                { $skip: skip },
                { $limit: limit }
            ]
        });

        return sendResponse(res, 200, "Fetched successfully", {
            page,
            limit,
            totalPages,
            totalCount,
            books: Books
        });
    } catch (error) {
        console.error(error);
        return sendResponse(res, 500, "Internal Server Error");
    }
};

EbookMedia.UserPurchasedBook = async (req, res) => {
    try {
        const currentUser = req.vsuser;
        const userId = currentUser._id.toString();
        const { storyId } = req.query;

        if (!storyId) {
            return sendResponse(res, 400, "storyId is required");
        }

        const purchasedStory = await dbService.selectData({
            collection: StoryBookModel,
            where: { userId: userId, storyId: storyId },
            findOne: true
        });

        if (!purchasedStory) {
            return sendResponse(res, 403, "You have not purchased this book");
        }


        const pages = await dbService.selectData({
            collection: templatePageModel,
            where: {
                storyId,
                isDeleted: { $ne: true }
            },
            sort: 'order=1',
            limit: 1,
            findOne: true,
            populateAry: { path: 'storyId' }
        });

        const firstPage = pages;

        if (!firstPage) {
            return sendResponse(res, 404, "First page not found or deleted");
        }

        // Return both purchasedStory and firstPage
        return sendResponse(res, 200, "Purchased book data fetched successfully", {
            purchasedStory,
            firstPage
        });

    } catch (error) {
        console.error(error);
        return sendResponse(res, 500, "Internal Server Error");
    }
};



export default EbookMedia