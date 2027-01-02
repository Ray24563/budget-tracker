import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { useState, useEffect } from "react";
import { getMonthlyCashAdjustments } from "../api/cashAdjustment";
import Loader from "./Loader";
import useTickFormatter from "../constants/UseTickFormatter";
import useTickSize from "../constants/UseTickSize";


const COLORS = { shortage: "#f87171", overage: "#4ade80" };

const StatCard = ({ label, value, color = "text-[#e2d9f3]" }) => (
  <div className="bg-[#0a0818] border border-[#2e2460] rounded-lg px-4 sm:px-6 py-4">
    <p className="text-[#6b5f8a] text-xs mb-1">{label}</p>
    <p className={`font-bold text-sm sm:text-2xl ${color}`}>{value}</p>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;

  const rows = payload.filter((p) => p.value !== 0);
  if (rows.length === 0) return null;

  return (
    <div className="bg-[#1c1640] border border-[#2e2460] rounded-lg">
      <p className="text-[#6b5f8a] text-sm mb-2">{label}</p>
      {rows.map((p) => (
        <p
          key={p.dataKey}
          className="text-xs font-bold"
          style={{ color: COLORS[p.dataKey] }}
        >
          {p.dataKey === "shortage" ? "Shortage" : "Overage"}: ₱{Math.abs(p.value).toLocaleString()}
        </p>
      ))}
    </div>
  );
};

export default function CashAdjustmentChart() {
  const currentYear = new Date().getFullYear();
  const [anomaliesYear, setAnomaliesYear] = useState(currentYear);
  const [anomaliesData, setAnomaliesData] = useState(null);
  const [anomaliesError, setAnomaliesError] = useState("");
  const [anomaliesLoading, setAnomaliesLoading] = useState(true);
  const yearOptions = Array.from({ length: 4 }, (_, i) => currentYear - 3 + i);
  const responsiveTickFormatter = useTickFormatter();
  const responsiveTickSize = useTickSize();

  useEffect(() => {
    const loadAnomalies = async () => {
      setAnomaliesLoading(true);
      try {
        const res = await getMonthlyCashAdjustments(anomaliesYear);
        setAnomaliesData(res);
        setAnomaliesError("");
      } catch {
        setAnomaliesError("Failed to load cash adjustment chart.");
      } finally {
        setAnomaliesLoading(false);
      }
    };
    loadAnomalies();
  }, [anomaliesYear]);

  const monthly = anomaliesData?.monthly ?? [];
  const hasData = monthly.some((m) => m.shortage > 0 || m.overage > 0);

  // Shortages go below zero, overages above
  const data = monthly.map((m) => ({
    month: m.month,
    shortage: -m.shortage,
    overage: m.overage,
  }));

  return (
    <div className="bg-[#1c1640] border border-[#2e2460] rounded-lg px-8 py-6 mb-6">
      <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center sm:items-start mb-4">
        <div>
          <h2 className="text-[#e2d9f3] syne-heading text-xl font-bold mb-3">
            Anomalies Recorded
          </h2>
        </div>

        <select
          value={anomaliesYear}
          onChange={(e) => setAnomaliesYear(Number(e.target.value))}
          className="bg-[#0a0818] border border-[#2e2460] text-[#e2d9f3] rounded-lg px-3 py-2 text-sm"
        >
          {yearOptions.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {anomaliesError ? (
        <p className="text-red-400 text-sm">{anomaliesError}</p>
      ) : anomaliesLoading ? (
        <Loader/>
      ) : !hasData ? (
        <p className="text-[#6b5f8a] text-sm text-center">No anomalies recorded in {anomaliesYear}.</p>
      ) : (
        <>
          <div className="overflow-x-auto md:overflow-visible">
            <div className="min-w-150 md:min-w-0">
              <ResponsiveContainer width="100%" height={window.innerWidth >= 1280 ? 280 : window.innerWidth >= 768 ? 250 : 200}>
                <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2e2460" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#6b5f8a", fontSize: responsiveTickSize }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#6b5f8a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={responsiveTickFormatter}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#2e2460", opacity: 0.5 }} />
                  <ReferenceLine y={0} stroke="#6b5f8a" />
                  <Bar dataKey="shortage" fill={COLORS.shortage} maxBarSize={24} />
                  <Bar dataKey="overage" fill={COLORS.overage} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <StatCard label="Adjustments" value={anomaliesData.summary.count} />
            <StatCard
              label="Total Shortage"
              value={`₱ ${anomaliesData.summary.total_shortage.toLocaleString()}`}
              color="text-red-400"
            />
            <StatCard
              label="Total Overage"
              value={`₱ ${anomaliesData.summary.total_overage.toLocaleString()}`}
              color="text-green-400"
            />
            <StatCard
              label="Net"
              value={`${anomaliesData.summary.net < 0 ? "-" : anomaliesData.summary.net > 0 ? "+" : ""} ₱ ${Math.abs(anomaliesData.summary.net).toLocaleString()}`}
              color={
                anomaliesData.summary.net < 0
                  ? "text-red-400"
                  : anomaliesData.summary.net > 0
                  ? "text-green-400"
                  : "text-[#e2d9f3]"
              }
            />
          </div>
        </>
      )}
    </div>
  );
}