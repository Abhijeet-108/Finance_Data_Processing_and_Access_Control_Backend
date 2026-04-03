import jwt from "jsonwebtoken";
import { ApiError } from "../utils/apiError.js";
import {ApiResponse} from "../utils/ApiResponse.js";

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if(!authHeader){
        return res.status(401).json(new ApiResponse(401, "No token Provided"));
    }

    try {
        const token = authHeader.split(" ")[1];

        if(!token){
            return res.status(401).json(new ApiResponse(401, "Invalid token format"));
        }

        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        console.log("Invalid Token: ", error);
        throw new ApiError(401, "Invalid Token");
    }
}

const isAdmin = (req, res, next) => {
    if(req.user.role !== "admin"){
        return res.status(403).json(new ApiResponse(403, "Admin access only"));
    }
    next();
};

const isViewer = (req, res, next) => {
    if(req.user.role !== "viewer"){
        return res.status(403).json(new ApiResponse(403, "Viewer access only"));
    }
    next();
};

const isAnalyst = (req, res, next) => {
    if(req.user.role !== "analyst"){
        return res.status(403).json(new ApiResponse(403, "Analyst access only"));
    }
    next();
};

const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if(!roles.includes(req.user.role)){
            return res.status(403).json(new ApiResponse(403, "Access denied"));
        }
        next();
    };
}

export {verifyToken, isAdmin, isViewer, isAnalyst, authorizeRoles};