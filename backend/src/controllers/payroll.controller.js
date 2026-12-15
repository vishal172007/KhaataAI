const PayPeriod    = require("../models/PayPeriod");
const AttendanceLog = require("../models/AttendanceLog");
const Employee     = require("../models/Employee");
const { calculateSalary } = require("../services/calcEngine");

// POST /api/payroll/init  — create or return PayPeriod + logs for a month
const initPayroll = async (req, res) => {
  try {
    const { month, year } = req.body;
    const employerId = req.employer._id;

    if (!month || !year) return res.status(400).json({ message: "Month and year required" });

    // Get or create the pay period
    let payPeriod = await PayPeriod.findOne({ employerId, month, year });
    if (!payPeriod) {
      payPeriod = await PayPeriod.create({ employerId, month, year });
    }

    // Get all active employees
    const employees = await Employee.find({ employerId, isActive: true });

    // Create attendance logs for any employee that doesn't have one yet
    for (const emp of employees) {
      await AttendanceLog.findOneAndUpdate(
        { payPeriodId: payPeriod._id, employeeId: emp._id },
        { $setOnInsert: { payPeriodId: payPeriod._id, employeeId: emp._id, employerId, daysPresent: req.employer.workingDays || 26 } },
        { upsert: true, new: true }
      );
    }

    // Return period with all logs populated
    const logs = await AttendanceLog.find({ payPeriodId: payPeriod._id }).populate("employeeId");
    res.json({ payPeriod, logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/payroll?month=6&year=2025
const getPayroll = async (req, res) => {
  try {
    const { month, year } = req.query;
    const employerId = req.employer._id;

    const payPeriod = await PayPeriod.findOne({ employerId, month, year });
    if (!payPeriod) return res.status(404).json({ message: "Payroll not found for this period" });

    const logs = await AttendanceLog.find({ payPeriodId: payPeriod._id }).populate("employeeId");
    res.json({ payPeriod, logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/payroll/log/:logId  — update one employee's attendance
const updateLog = async (req, res) => {
  try {
    const log = await AttendanceLog.findOne({ _id: req.params.logId, employerId: req.employer._id });
    if (!log) return res.status(404).json({ message: "Log not found" });

    // Check the pay period isn't already finalised
    const payPeriod = await PayPeriod.findById(log.payPeriodId);
    if (payPeriod.status === "finalised") {
      return res.status(400).json({ message: "Cannot edit a finalised payroll" });
    }

    const allowedFields = ["daysPresent", "paidLeave", "unpaidDays", "otHours", "bonus", "advance"];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) log[field] = req.body[field];
    });

    await log.save();
    const populated = await log.populate("employeeId");
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/payroll/:payPeriodId/finalise — lock payroll and store computed values
const finalisePayroll = async (req, res) => {
  try {
    const payPeriod = await PayPeriod.findOne({ _id: req.params.payPeriodId, employerId: req.employer._id });
    if (!payPeriod) return res.status(404).json({ message: "Pay period not found" });
    if (payPeriod.status === "finalised") return res.status(400).json({ message: "Already finalised" });

    const logs = await AttendanceLog.find({ payPeriodId: payPeriod._id }).populate("employeeId");
    const workingDays = req.employer.workingDays || 26;

    // Calculate and save net pay for each log
    for (const log of logs) {
      const calc = calculateSalary(log.employeeId, log, workingDays);
      log.grossPay    = calc.earnedGross;
      log.otPay       = calc.otPay;
      log.employeePF  = calc.employeePF;
      log.employeeESI = calc.employeeESI;
      log.netPay      = calc.netPay;
      await log.save();
    }

    payPeriod.status      = "finalised";
    payPeriod.finalisedAt = new Date();
    await payPeriod.save();

    const updatedLogs = await AttendanceLog.find({ payPeriodId: payPeriod._id }).populate("employeeId");
    res.json({ payPeriod, logs: updatedLogs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/payroll/history — list all pay periods
const getHistory = async (req, res) => {
  try {
    const periods = await PayPeriod.find({ employerId: req.employer._id }).sort({ year: -1, month: -1 });
    res.json(periods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { initPayroll, getPayroll, updateLog, finalisePayroll, getHistory };
