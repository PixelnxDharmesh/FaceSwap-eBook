let dbService = {
    manageKeys: (keys = null) => {
        let result = {};
        if (keys && typeof keys == 'string' && keys.split(',').length) {
            keys.split(',').map(d => {
                result[d] = 1;
            });
        }
        return result;
    },

    insertData: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                let createObj;
                let { collection, data } = p;
                if (!Array.isArray(data)) {
                    createObj = collection.create(data)
                } else {
                    createObj = collection.insertMany(data)
                }
                let result = await createObj
                resolve(result);
            } catch (e) {
                reject(e)
            }
        })
    },

    updateData: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                let { collection, data, where, limit } = p;
                let createObj;
                if (limit) {
                    createObj = collection.updateOne(where, data);
                } else {
                    createObj = collection.updateMany(where, data);
                }
                let result = await createObj
                resolve(result);
            } catch (e) {
                reject(e)
            }

        });

    },

    selectData: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                let { collection, where, limit, keys, skip, sort, page, populateAry, findOne = false } = p;
                keys = keys ? dbService.manageKeys(keys) : {},
                limit = typeof limit !== 'undefined' ? limit : 10;
                page = page || 1;
                let createObj;
                if (findOne) {
                    createObj = collection.findOne(where, keys)
                } else {
                    createObj = collection.find(where, keys)
                }
                if (populateAry) {

                    if ('multiple' in populateAry) {
                        populateAry.multiple.map((populateData) => {
                            createObj = dbService.manageMyPopulate(populateData, createObj);
                        });
                    } else {
                        createObj = dbService.manageMyPopulate(populateAry, createObj);
                    }

                }
                if (typeof limit !== 'undefined' && limit > 0) {
                    createObj.limit(limit);
                    const skipCount = typeof skip !== 'undefined' ? skip : (page - 1) * limit;
                    createObj.skip(skipCount);
                }

                if (sort && sort != '') {
                    let shBoj = {},
                        chkSort = sort.split(',');
                    if (chkSort.length) {
                        chkSort.map(sh => {
                            let chkD = sh.split('=');
                            if (chkD.length > 1) {
                                let k = chkD[0].trim(), d = chkD[1].trim();
                                shBoj[[k]] = +d;
                            }
                        });
                    }
                    createObj.sort(shBoj);
                } else {
                    createObj.sort({ createdAt: -1 });
                }

                let result = await createObj
                resolve(result);
            } catch (e) {
                reject(e)
            }
        });

    },

    manageMyPopulate: (populateAry, createObj) => {
        if (populateAry.length) {
            if (populateAry.length == 1) {
                createObj.populate(populateAry[0]);
            } else {
                createObj.populate(populateAry[0], populateAry[1]);
            }
        } else {
            createObj.populate(populateAry);
        }

        return createObj;
    },

    deleteData: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                let { collection, where, limit } = p;
                let createObj;
                if (limit == 1) {
                    createObj = collection.deleteOne(where);
                } else {
                    createObj = collection.deleteMany(where);
                }

                let result = await createObj
                resolve(result);
            } catch (e) {
                reject(e)
            }
        });

    },

    countData: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                let { collection, where, } = p;
                let createObj = collection.countDocuments(where);
                let result = await createObj
                resolve(result);
            } catch (e) {
                reject(e)
            }
        });

    },

    aggregateData: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                let { collection, aggregateCnd } = p;
                let createObj = collection.aggregate(aggregateCnd);
                let result = await createObj
                resolve(result);
            } catch (e) {
                reject(e)
            }
        });
    },

    findOneAndUpdate: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                let { collection, where, data } = p;
                let createObj = collection.findOneAndUpdate(where, data)
                let result = await createObj
                resolve(result);
            } catch (e) {
                reject(e)
            }
        });

    },

    bulkUpdateData: (p) => {
        return new Promise(async (resolve, reject) => {
            try {
                const { collection, updates } = p;

                const bulkOps = updates.map(({ where, update }) => ({
                    updateOne: {
                        filter: where,
                        update: { $set: update }
                    }
                }));

                const result = await collection.bulkWrite(bulkOps);
                resolve(result);
            } catch (e) {
                reject(e);
            }
        });
    }

}

export default dbService