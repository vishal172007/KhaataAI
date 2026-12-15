const mongoose = require("mongoose");

const attendanceLogSchema = new mongoose.Schema(
  {
    payPeriodId: { type: mongoose.Schema.Types.ObjectId, ref: "PayPeriod", required: true },
    employeeId:  { type: mongoose.Schema.Types.ObjectId, ref: "Employee",  required: true },
    employerId:  { type: mongoose.Schema.Types.ObjectId, ref: "Employer",  required: true },
    daysPresent: { type: Number, default: 26, min: 0 },
    paidLeave:   { type: Number, default: 0,  min: 0 },
    unpaidDays:  { type: Number, default: 0,  min: 0 },
    otHours:     { type: Number, default: 0,  min: 0 },
    bonus:       { type: Number, default: 0,  min: 0 },
    advance:     { type: Number, default: 0,  min: 0 },
    // Computed and stored on finalise
    grossPay:    { type: Number, default: 0 },
    employeePF:  { type: Number, default: 0 },
    employeeESI: { type: Number, default: 0 },
    otPay:       { type: Number, default: 0 },
    netPay:      { type: Number, default: 0 },
  },
  { timestamps: true }
);

attendanceLogSchema.index({ payPeriodId: 1, employeeId: 1 }, { unique: true });

module.exports = mongoose.model("AttendanceLog", attendanceLogSchema);
