import { ApiError } from "../utils/apiError.js";
import {ApiResponse} from "../utils/ApiResponse.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";

export const UserRegister = asyncHandler(async(req, res) => {
    try {
        const {email, fullName, phone, password,role} = req.body;
        if (!fullName?.trim() || !email?.trim() || !password?.trim() || !phone || !role) {
            throw new ApiError(400, "Missing required user details");
        }

        const existedUser = await User.findOne({ email });
        if (existedUser) {
            throw new ApiError(409, "User is already registered");
        }

        const newUser = await User.create({
            email,
            fullName,
            phone,
            password,
            role,
        })

        const generateAccessToken = newUser.generateAccessToken();
        const generateRefreshToken = newUser.generateRefreshToken();

        return res.status(201).json(new ApiResponse(201, "User registered successfully", {
            user: newUser,
            accessToken: generateAccessToken,
            refreshToken: generateRefreshToken
        }))

    } catch (error) {
        console.log("Error in user registration", error);
        throw new ApiError(500,"User registration failed");
    }
});

export const UserLogin = asyncHandler(async(req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({email}).select("+password");
        if(!user){
            return res.status(401).json(new ApiResponse(401, "Invalid email or password"));
        }

        const isMatch = await user.isPasswordCorrect(password);
        if(!isMatch) return res.status(401).json(new ApiResponse(401, "Invalid Email and Password"));

        const generateAccessToken = user.generateAccessToken();
        const generateRefreshToken = user.generateRefreshToken();

        User.password = undefined;

        res.cookie("accessToken", generateAccessToken, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000,
        })

        res.cookie("refreshToken", generateRefreshToken, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: 30 * 24 * 60 * 60 * 1000,
        })

        return res.status(200).json(new ApiResponse(200, "User logged in successfully", {
            user,
            accessToken: generateAccessToken,
            refreshToken: generateRefreshToken
        }))

    } catch (error) {
        console.log("Error occur while user login: ", error)
        throw new ApiError(500,"User Login failed");
    }
});

export const UserLogout = asyncHandler(async(req, res) => {
    try {
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");

        return res.status(200).json(new ApiResponse(200, "User logged out successfully"));
    } catch (error) {
        console.log("Error occur while user logout: ", error)
        throw new ApiError(500,"User Logout failed");
    }  
});

