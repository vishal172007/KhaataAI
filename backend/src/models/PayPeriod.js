const mongoose = require("mongoose");

const payPeriodSchema = new mongoose.Schema(
  {
    employerId:  { type: mongoose.Schema.Types.ObjectId, ref: "Employer", required: true },
    month:       { type: Number, required: true, min: 1, max: 12 },
    year:        { type: Number, required: true },
    status:      { type: String, enum: ["draft", "finalised"], default: "draft" },
    finalisedAt: { type: Date },
  },
  { timestamps: true }
);

payPeriodSchema.index({ employerId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("PayPeriod", payPeriodSchema);
