import UserModel from "../services/Database/Mongodb/Models/User.js";
import TemplateModel from "../services/Database/Mongodb/Models/Templates.js";
import StoryBook from "../services/Database/Mongodb/Models/StoryBook.js";
import TransactionModel from "../services/Database/Mongodb/Models/Transaction.js";
import { sendResponse } from "../helper/api.js";
import dbService from "../services/Database/Mongodb/helper.js";
import templatePageModel from "../services/Database/Mongodb/Models/TemplatesPages.js";

const adminController = {}

adminController.GetDashboardData = async (req, res) => {
  try {
    const currentUser = req.vsuser;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied. Admins only.");
    }

    const now = new Date();
    const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);


    const [ totalUsers,totalTemplates,totalStorybook,totalTransactionData,lastMonthTransactionData] = await Promise.all([
      dbService.countData({
        collection: UserModel,
        where: { isDeleted: { $ne: true } ,role: { $ne: "admin" }}
        
      }),
      dbService.countData({
        collection: TemplateModel,
        where: { isDeleted: { $ne: true } }
      }),
      dbService.countData({
        collection: StoryBook,
        where: { isDeleted: { $ne: true } }
      }),
      dbService.aggregateData({
        collection: TransactionModel,
        aggregateCnd: [
          { $group: { _id: null, totalAmount: { $sum: "$price" } } }
        ]
      }),
      dbService.aggregateData({
        collection: TransactionModel,
        aggregateCnd: [
          {
            $match: {
              createdAt: {
                $gte: startOfCurrentMonth,
                $lt: startOfNextMonth
              }
            }
          },
          {
            $group: {
              _id: null,
              totalAmount: { $sum: "$price" }
            }
          }
        ]
      })
    ]);

    const responseData = {
      totalUsers,
      totalTemplates,
      totalStorybook,
      totalTransactionAmount: totalTransactionData[0]?.totalAmount || 0,
      MonthTransactionAmount: lastMonthTransactionData[0]?.totalAmount || 0
    };

    return sendResponse(res, 200, "Dashboard data fetched successfully", responseData);
  } catch (error) {
    console.error("GetDashboardData Error:", error);
    return sendResponse(res, 500, "Something went wrong while fetching dashboard data");
  }
};

adminController.GetLatestbooks = async (req, res) => {
  try {
    const currentUser = req.vsuser;

    if (!currentUser || currentUser.role !== "admin") {
      return sendResponse(res, 403, "Access denied. Admins only.");
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const latestBooks = await dbService.aggregateData({
      collection: TransactionModel,
      aggregateCnd: [
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: "$userId",
            latestBook: { $first: "$$ROOT" }
          }
        },
        { $replaceRoot: { newRoot: "$latestBook" } },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user"
          }
        },
        { $unwind: "$user" },
        {
          $project: {
            _id: 1,
            userId: 1,
            storyId: 1,
            bookName: 1,
            price: 1,
            type: 1,
            createdAt: 1,
            user: {
              _id: "$user._id",
              name: "$user.name",
              email: "$user.email"
            }
          }
        }
      ]
    });

    const allPromises = latestBooks.map(async (item) => {
      const userId = item.userId;
      const createdAtDate = new Date(item.createdAt);
      const startOfDay = new Date(createdAtDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(createdAtDate.setHours(23, 59, 59, 999));

      const sameDayBooks = await dbService.selectData({
        collection: TransactionModel,
        where: {
          userId: userId,
          createdAt: { $gte: startOfDay, $lte: endOfDay }
        },
        lean: true
      });

      const booksWithFirstPage = await Promise.all(
        sameDayBooks.map(async (book) => {
          const firstPage = await dbService.selectData({
            collection: templatePageModel,
            where: { storyId: book.storyId },
            findOne: true,
            lean: true
          });
          if (!firstPage) return null;
          return {
            ...book._doc,
            user: item.user,
            firstPage
          };
        })
      );

      return booksWithFirstPage;
    });

    const fullLatestBooksNested = await Promise.all(allPromises);
    let fullLatestBooks = fullLatestBooksNested.flat().filter(Boolean);

    fullLatestBooks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const totalCount = fullLatestBooks.length;
    const totalPages = Math.ceil(totalCount / limit);

    fullLatestBooks = fullLatestBooks.slice(skip, skip + limit);

    return sendResponse(res, 200, "Fetched latest books with first page", {
      limit,
      page,
      totalCount,
      totalPages,
      fullLatestBooks
    });
  } catch (error) {
    console.log(error, "error");
    return sendResponse(res, 500);
  }
};


export default adminController