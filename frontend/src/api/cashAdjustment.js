import { request } from "./request";

export const getCashAdjustments = (year) =>
  request(`/cash-adjustments?year=${year}`);

export const addCashAdjustment = (body) =>
  request("/cash-adjustments", { method: "POST", body: JSON.stringify(body) });

export const deleteCashAdjustment = (id) =>
  request(`/cash-adjustments/${id}`, { method: "DELETE" });