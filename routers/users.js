const express = require("express");
const User = require("../models/users");
const auth = require("../middleware/auth");

const router = express.Router();

// Add User (Signup)
router.post("/users", async (req, res) => {
    try {
        const user = new User(req.body);
        await user.save();

        const token = await user.generateToken();

        res.status(201).send({ user, token });

    } catch (error) {
        res.status(400).send(error);
    }
});


// Login
router.post("/login", async (req, res) => {
    try {
        const user = await User.findByCredentials(
            req.body.email,
            req.body.password
        );

        const token = await user.generateToken();

        res.status(200).send({ user, token });

    } catch (error) {
        res.status(400).send({ error: error.message });
    }
});


// GET Profile
router.get("/profile", auth, async (req, res) => {
    res.status(200).send(req.user);
});


// Update Profile
router.patch("/profile", auth, async (req, res) => {
    try {
        const updates = Object.keys(req.body);

        const allowedUpdates = ["username", "age", "monthlyBudget", "password"];

        const isValidOperation = updates.every((update) => allowedUpdates.includes(update) );

        if (!isValidOperation) {
            return res.status(400).send({ error: "Invalid Updates" });
        }

        updates.forEach((update) => {
            req.user[update] = req.body[update];
        });

        await req.user.save();

        res.status(200).send(req.user);

    } catch (error) {
        res.status(400).send(error);
    }
});


// Profile
router.delete("/profile", auth, async (req, res) => {
    try {
        await req.user.deleteOne();

        res.status(200).send({ message: "User Deleted Successfully" });

    } catch (error) {
        res.status(500).send(error);
    }
});


// Logout
router.delete("/logout", auth, async (req, res) => {
    try {
        req.user.tokens = req.user.tokens.filter((token) => {
            return token !== req.token;
        });

        await req.user.save();

        res.status(200).send({ message: "Logged Out Successfully" });

    } catch (error) {
        res.status(500).send(error);
    }
});


// Logout All
router.delete("/logoutAll", auth, async (req, res) => {
    try {
        req.user.tokens = [];

        await req.user.save();

        res.status(200).send({ message: "Logged Out From All Sessions" });

    } catch (error) {
        res.status(500).send(error);
    }
});


module.exports = router;

