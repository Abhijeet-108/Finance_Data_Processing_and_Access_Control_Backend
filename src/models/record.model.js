import mongoose from "mongoose";

const recordSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    amount: {
        type: Number,
        required: true,
    },

    type: {
        type: String,
        enum: ["income", "expense"],
        required: true,
    },

    category: {
        type: String,
        required: true,
        trim: true,
    },

    date: {
        type: Date,
        default: Date.now,
    },
    note: {
        type: String,
        trim: true,
    },
},
{
    timestamps: true
})

export const Record = mongoose.model("Record", recordSchema);