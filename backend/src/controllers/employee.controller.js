const Employee = require("../models/Employee");

// GET /api/employees
const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ employerId: req.employer._id, isActive: true }).sort({ name: 1 });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/employees
const createEmployee = async (req, res) => {
  try {
    const { name, phone, basicPay, hra, allowances, bankAccount, ifsc, pan, pfEnrolled, esiEnrolled, otMultiplier, leavesPerYear } = req.body;

    if (!name || !basicPay) {
      return res.status(400).json({ message: "Name and basic pay are required" });
    }

    const employee = await Employee.create({
      employerId: req.employer._id,
      name, phone, basicPay, hra, allowances,
      bankAccount, ifsc, pan,
      pfEnrolled, esiEnrolled, otMultiplier, leavesPerYear,
    });

    res.status(201).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/employees/:id
const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, employerId: req.employer._id });
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/employees/:id
const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, employerId: req.employer._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/employees/:id  (soft delete)
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, employerId: req.employer._id },
      { isActive: false },
      { new: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json({ message: "Employee removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEmployees, createEmployee, getEmployee, updateEmployee, deleteEmployee };
