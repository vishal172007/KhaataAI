import api from "./axiosInstance";

export const getEmployeesApi    = ()           => api.get("/employees");
export const createEmployeeApi  = (data)       => api.post("/employees", data);
export const updateEmployeeApi  = (id, data)   => api.put(`/employees/${id}`, data);
export const deleteEmployeeApi  = (id)         => api.delete(`/employees/${id}`);
