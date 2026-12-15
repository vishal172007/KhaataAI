/**
 * KhaataAI Calc Engine — CLIENT SIDE
 * Identical logic to backend/src/services/calcEngine.js
 * Used for live salary preview as the user types — no API call needed.
 */

export function calculateSalary(employee, log, workingDays = 26) {
  const basicPay     = Number(employee.basicPay)     || 0;
  const hra          = Number(employee.hra)          || 0;
  const allowances   = Number(employee.allowances)   || 0;
  const otMultiplier = Number(employee.otMultiplier) || 1.5;
  const pfEnrolled   = employee.pfEnrolled !== false;
  const esiEnrolled  = employee.esiEnrolled !== false;

  const daysPresent = Number(log.daysPresent) || 0;
  const paidLeave   = Number(log.paidLeave)   || 0;
  const otHours     = Number(log.otHours)     || 0;
  const bonus       = Number(log.bonus)       || 0;
  const advance     = Number(log.advance)     || 0;

  const effectiveDays = Math.min(daysPresent + paidLeave, workingDays);
  const totalMonthly  = basicPay + hra + allowances;
  const dailyRate     = totalMonthly / workingDays;
  const earnedGross   = dailyRate * effectiveDays;

  const hourlyBasic = basicPay / workingDays / 8;
  const otPay       = hourlyBasic * otMultiplier * otHours;

  const pfBasic    = Math.min(basicPay, 15000);
  const employeePF = pfEnrolled ? pfBasic * 0.12 : 0;
  const employeeESI = esiEnrolled && earnedGross <= 21000 ? earnedGross * 0.0075 : 0;

  const netPay = earnedGross + otPay + bonus - employeePF - employeeESI - advance;

  return {
    effectiveDays:  +effectiveDays.toFixed(2),
    earnedGross:    +earnedGross.toFixed(2),
    otPay:          +otPay.toFixed(2),
    employeePF:     +employeePF.toFixed(2),
    employerPF:     pfEnrolled ? +(pfBasic * 0.12).toFixed(2) : 0,
    employeeESI:    +employeeESI.toFixed(2),
    bonus,
    advance,
    netPay:         +Math.max(0, netPay).toFixed(2),
  };
}
