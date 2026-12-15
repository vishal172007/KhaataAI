import api from "./axiosInstance";

export const initPayrollApi     = (data)        => api.post("/payroll/init", data);
export const getPayrollApi      = (month, year) => api.get(`/payroll?month=${month}&year=${year}`);
export const updateLogApi       = (logId, data) => api.patch(`/payroll/log/${logId}`, data);
export const finalisePayrollApi = (payPeriodId) => api.post(`/payroll/${payPeriodId}/finalise`);
export const getHistoryApi      = ()            => api.get("/payroll/history");
