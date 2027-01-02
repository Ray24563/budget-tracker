import { request } from "./request";

export const getAllCashAdjustments = () =>
  request("/cash-adjustments");

export const getMonthlyCashAdjustments = (year) =>
  request(`/cash-adjustments/monthly/${year}`);

export const addCashAdjustment = (body) =>
  request("/cash-adjustments", { method: "POST", body: JSON.stringify(body) });

export const deleteCashAdjustment = (id) =>
  request(`/cash-adjustments/${id}`, { method: "DELETE" });