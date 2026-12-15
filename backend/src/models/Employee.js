const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    employerId:   { type: mongoose.Schema.Types.ObjectId, ref: "Employer", required: true },
    name:         { type: String, required: true, trim: true },
    phone:        { type: String, trim: true, default: "" },
    bankAccount:  { type: String, default: "" },
    ifsc:         { type: String, default: "" },
    pan:          { type: String, default: "" },
    basicPay:     { type: Number, required: true, min: 0 },
    hra:          { type: Number, default: 0 },
    allowances:   { type: Number, default: 0 },
    pfEnrolled:   { type: Boolean, default: true },
    esiEnrolled:  { type: Boolean, default: true },
    otMultiplier: { type: Number, default: 1.5 },
    leavesPerYear:{ type: Number, default: 12 },
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);
