const express = require("express");
const router  = express.Router();
const { getEmployees, createEmployee, getEmployee, updateEmployee, deleteEmployee } = require("../controllers/employee.controller");
const { protect } = require("../middleware/auth.middleware");

router.use(protect); // all employee routes require login

router.route("/").get(getEmployees).post(createEmployee);
router.route("/:id").get(getEmployee).put(updateEmployee).delete(deleteEmployee);

module.exports = router;
