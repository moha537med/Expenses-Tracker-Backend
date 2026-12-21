const mongoose = require("mongoose");
const validator = require("validator");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");

// JWT Secret
const secret = process.env.JWT_SECRET || "expenseTrackerSecret";

// create schema
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        trim: true,
        minlength: 8,
        validate(val) {
            const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).+$/;

            if (!regex.test(val)) {
                throw new Error("Password must contain uppercase, lowercase, number and special character");
            }
        }
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true,
        validate(val) {
            if (!validator.isEmail(val)) {
                throw new Error("Email Is Invalid");
            }
        }
    },

    age: {
        type: Number,
        default: 18,
        validate(val) {
            if (val <= 0) {
                throw new Error("Age Must Be Positive Number (Higher Than 0)");
            }
        }
    },

    monthlyBudget: {
        type: Number,
        default: 0,
        validate(val) {
            if (val < 0) {
                throw new Error("Monthly Budget Must Be 0 Or Higher");
            }
        }
    },

    tokens: [{
        type: String,
        required: true
    }]
});


// 1- Hash Password Before Save
userSchema.pre("save", async function() {
    const user = this;

    if (user.isModified("password")) {
        user.password = await bcryptjs.hash(user.password, 8);
    }
});


// 2- Find User By Credentials
userSchema.statics.findByCredentials = async (email, password) => {

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
        throw new Error("Unable to login");
    }

    const isMatch = await bcryptjs.compare(password, user.password);

    if (!isMatch) {
        throw new Error("Unable to login");
    }

    return user;
};


// 3- Generate JWT Token
userSchema.methods.generateToken = async function() {

    const user = this;

    const token = jwt.sign(
        { _id: user._id.toString() },
        secret
    );

    user.tokens = user.tokens.concat(token);

    await user.save();

    return token;
};


// 4- Hide Password And Tokens
userSchema.methods.toJSON = function() {

    const user = this;

    const userObject = user.toObject();

    delete userObject.password;
    delete userObject.tokens;

    return userObject;
};


const User = mongoose.model("User", userSchema);

module.exports = User;
