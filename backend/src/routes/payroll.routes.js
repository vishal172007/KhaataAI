const express = require("express");
const router  = express.Router();
const { initPayroll, getPayroll, updateLog, finalisePayroll, getHistory } = require("../controllers/payroll.controller");
const { protect } = require("../middleware/auth.middleware");

router.use(protect);

router.post("/init",                    initPayroll);
router.get("/",                         getPayroll);
router.get("/history",                  getHistory);
router.patch("/log/:logId",             updateLog);
router.post("/:payPeriodId/finalise",   finalisePayroll);

module.exports = router;
