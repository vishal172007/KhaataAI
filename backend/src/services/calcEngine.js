/**
 * KhaataAI Salary Calculation Engine
 * Pure function — no DB calls, no side effects.
 * Used by BOTH backend (before saving) and frontend (live preview).
 */

function calculateSalary(employee, log, workingDays = 26) {
  const { basicPay, hra = 0, allowances = 0, otMultiplier = 1.5, pfEnrolled = true, esiEnrolled = true } = employee;
  const { daysPresent = 26, paidLeave = 0, otHours = 0, bonus = 0, advance = 0 } = log;

  // Effective days = days actually present + paid leave days
  const effectiveDays = Math.min(daysPresent + paidLeave, workingDays);

  // Gross earned = (total monthly salary / working days) * effective days
  const totalMonthly = basicPay + hra + allowances;
  const dailyRate    = totalMonthly / workingDays;
  const earnedGross  = dailyRate * effectiveDays;

  // Overtime pay = (basic / working days / 8 hours) * OT multiplier * OT hours
  const hourlyBasic = basicPay / workingDays / 8;
  const otPay       = hourlyBasic * otMultiplier * otHours;

  // PF — 12% of basic, basic capped at ₹15,000 for PF calculation
  const pfBasic    = Math.min(basicPay, 15000);
  const employeePF = pfEnrolled ? pfBasic * 0.12 : 0;

  // ESI — 0.75% of gross, only if gross ≤ ₹21,000
  const employeeESI = esiEnrolled && earnedGross <= 21000 ? earnedGross * 0.0075 : 0;

  // Net pay
  const netPay = earnedGross + otPay + bonus - employeePF - employeeESI - advance;

  return {
    effectiveDays:  parseFloat(effectiveDays.toFixed(2)),
    earnedGross:    parseFloat(earnedGross.toFixed(2)),
    otPay:          parseFloat(otPay.toFixed(2)),
    employeePF:     parseFloat(employeePF.toFixed(2)),
    employerPF:     pfEnrolled ? parseFloat((pfBasic * 0.12).toFixed(2)) : 0,
    employeeESI:    parseFloat(employeeESI.toFixed(2)),
    bonus:          bonus,
    advance:        advance,
    netPay:         parseFloat(Math.max(0, netPay).toFixed(2)),
  };
}

module.exports = { calculateSalary };
