import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Record } from "../models/record.model.js";
import mongoose from "mongoose";

export const CreateRecord = asyncHandler(async(req, res) => {
    try {
        const {amount, type, category, note} = req.body;
        if(!amount || !type || !category){
            throw new ApiError(400, "Missing required record details");
        }

        if(req.user.role !== "admin"){
            throw new ApiError(403, "Only admin can create records");
        }

        const newRecord = await Record.create({
            user: req.user._id,
            amount,
            type,
            category,
            note,
        })

        return res.status(201).json(new ApiResponse(201, "Record created successfully", newRecord));
    } catch (error) {
        console.log("Error in Creating record", error);
        throw new ApiError(500,"Create Record failed");
    }
});

export const ViewRecord = asyncHandler(async(req, res) => {
    try {
        const record = await Record.find();

        return res.status(200).json(new ApiResponse(200, "Records retrieved successfully", record));
    } catch (error) {
        console.log("Error in viewing record", error);
        throw new ApiError(500,"view Record failed");
    }
});

export const UpdateRecord = asyncHandler(async(req, res) => {
    try {
        if(req.user.role !== "admin"){
            throw new ApiError(403, "Only admin can update records");
        }
        const {id} = req.params;
        const {amount, type, category, note} = req.body;
        const updatefiels = {};

        if(amount) updatefiels.amount = amount;
        if(type) updatefiels.type = type;
        if(category) updatefiels.category = category;
        if(note) updatefiels.note = note;

        const updatedRecord = await Record.findByIdAndUpdate(
            id,
            updatefiels, 
            {new: true, runValidators: true}
        );

        if(!updatedRecord){
            throw new ApiError(404, "Record not found");
        }

        return res.status(200).json(new ApiResponse(200, "Record updated successfully", updatedRecord));
    } catch (error) {
        console.log("Error in Updateing record", error);
        throw new ApiError(500,"Update Record failed");
    }
});

export const DeleteRecord = asyncHandler(async(req, res) => {
    try {
        const {id} = req.params;

        if(req.user.role !== "admin"){
            throw new ApiError(403, "Only admin can delete records");
        }

        const deletedRecord = await Record.findByIdAndDelete(id);

        if(!deletedRecord){
            throw new ApiError(404, "Record not found");
        }

        return res.status(200).json(new ApiResponse(200, "Record deleted successfully", deletedRecord));

    } catch (error) {
        console.log("Error in Deleting record", error);
        throw new ApiError(500,"Delete Record failed");
    }
});

export const FilterRecords = asyncHandler(async (req, res) => {

    const { category, type, date } = req.query;

    const filter = {};

    filter.user = req.user._id;

    if (category) {
        filter.category = category;
    }

    if (type) {
        filter.type = type;
    }

    if (date) {
        filter.date = {
            $gte: new Date(date),
            $lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
        }
    }

    const records = await Record.find(filter).sort({ date: -1 });

    return res.status(200).json(
        new ApiResponse(200, "Filtered records fetched", records)
    );
});

export const GetDashboardSummary = asyncHandler(async(req, res) => {
    try {

        let matchstage = {};
         
        if(req.user.role === "admin"){
            matchstage.user = new mongoose.Types.ObjectId(req.user._id);
        }

        // console.log("req.user:", req.user);
        // console.log("req.user._id type:", typeof req.user._id);

        const totals = await Record.aggregate([
            { $match: matchstage},
            {
                $group: {
                    _id: "$type",
                    total: { $sum: "$amount" },
                }
            }
        ]);

        let totalIncome = 0;
        let totalExpense = 0;

        totals.forEach(item => {
            if (item._id === "income") totalIncome = item.total;
            if (item._id === "expense") totalExpense = item.total;
        })

        const netBalance = totalIncome - totalExpense;

        return res.status(200).json(new ApiResponse(200, "Dashboard summary fetched successfully", {
            totalIncome,
            totalExpense,
            netBalance,
        }));
    } catch (error) {
        console.log("Error in fetching dashboard summary", error);
        throw new ApiError(500, "Failed to fetch dashboard summary");
    }
});