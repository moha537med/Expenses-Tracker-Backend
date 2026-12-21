const express = require("express");
const Expense = require("../models/expenses");
const auth = require("../middleware/auth");

const router = express.Router();

// Create Expense
router.post("/expenses", auth, async (req, res) => {
    try {
        const expense = new Expense({
            ...req.body,
            owner: req.user._id
        });

        await expense.save();
        res.status(201).send(expense);
    } catch (error) {
        res.status(400).send(error);
    }
});

// Get All Expenses
router.get("/expenses", auth, async (req, res) => {
    try {
        const expenses = await Expense.find({ owner: req.user._id });
        res.status(200).send(expenses);
    } catch (error) {
        res.status(500).send(error);
    }
});

// Get Expense By ID
router.get("/expenses/:id", auth, async (req, res) => {
    try {
        const expense = await Expense.findOne({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!expense) {
            return res.status(404).send({ error: "Unable To Find Expense" });
        }

        res.status(200).send(expense);
    } catch (error) {
        res.status(400).send(error);
    }
});

// Update Expense
router.patch("/expenses/:id", auth, async (req, res) => {
    try {
        const updates = Object.keys(req.body);
        const allowedUpdates = ["title", "amount", "category", "notes", "isPaid"];

        const isValidOperation = updates.every((update) =>
            allowedUpdates.includes(update)
        );

        if (!isValidOperation) {
            return res.status(400).send({ error: "Invalid Updates" });
        }

        const expense = await Expense.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!expense) {
            return res.status(404).send({ error: "Unable To Find Expense" });
        }

        res.status(200).send(expense);
    } catch (error) {
        res.status(400).send(error);
    }
});

// Delete Expense
router.delete("/expenses/:id", auth, async (req, res) => {
    try {
        const expense = await Expense.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!expense) {
            return res.status(404).send({ error: "Unable To Find Expense" });
        }

        res.status(200).send({ message: "Expense Deleted Successfully" });
    } catch (error) {
        res.status(400).send(error);
    }
});

module.exports = router;
