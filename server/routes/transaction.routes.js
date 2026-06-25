const express = require("express");
const router = express.Router();
const Transaction = require("../models/transaction.model");
const auth = require("../middleware/auth");

// GET transactions for logged-in user
router.get("/", auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({ userID: req.user.id }).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// POST transaction
router.post("/", auth, async (req, res) => {
  const { description, amount, type, category, date } = req.body;

  try {
    const newTransaction = new Transaction({
      userID: req.user.id,
      description,
      amount,
      type,
      category,
      date: date || new Date(),
    });

    const transaction = await newTransaction.save();
    res.json(transaction);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// PUT transaction (update)
router.put("/:id", auth, async (req, res) => {
  const { description, amount, type, category, date } = req.body;

  // Build transaction object
  const transactionFields = {};
  if (description) transactionFields.description = description;
  if (amount !== undefined) transactionFields.amount = amount;
  if (type) transactionFields.type = type;
  if (category) transactionFields.category = category;
  if (date) transactionFields.date = date;

  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    // Make sure user owns transaction
    if (transaction.userID.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { $set: transactionFields },
      { new: true }
    );

    res.json(transaction);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// DELETE transaction
router.delete("/:id", auth, async (req, res) => {
  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    // Make sure user owns transaction
    if (transaction.userID.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await Transaction.findByIdAndDelete(req.params.id);

    res.json({ message: "Transaction removed" });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

module.exports = router;
