const API_URL = import.meta.env.VITE_API_URL;

// Add new income
export const addIncome = async (data) => {
  const response = await fetch(`${API_URL}/income`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) throw new Error(response.status);
  return response.json();
};

// Get all income
export const getAllIncome = async () => {
  const response = await fetch(`${API_URL}/income`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`
    }
  });

  if (!response.ok) throw new Error(response.status);
  return response.json();
};

// Delete income
export const deleteIncome = async (id) => {
  const response = await fetch(`${API_URL}/income/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`
    }
  });

  if (!response.ok) throw new Error(response.status);
  return response.json();
};

// Income Presets
export const getIncomePresets = async () => {
  const response = await fetch(`${API_URL}/income/presets`, {
    headers: {
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`
    }
  });
  if (!response.ok) throw new Error(response.status);
  return response.json();
};

export const getSalaryIncome = async () => {
  const response = await fetch(`${API_URL}/income/salary`, {
    headers: {
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`
    }
  });
  if (!response.ok) throw new Error(response.status);
  return response.json();
};

export const getInterestByYear = async (year) => {
  const response = await fetch(`${API_URL}/income/interest/${year}`, {
    headers: {
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`
    }
  });
  if (!response.ok) throw new Error(response.status);
  return response.json();
};

export const getSalaryTotalByYear = async (year) => {
  const response = await fetch(`${API_URL}/income/salary/total/${year}`, {
    headers: {
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`
    }
  });
  if (!response.ok) throw new Error(response.status);
  return response.json();
};

export const getSalaryDistributionByYear = async (year) => {
  const response = await fetch(
    `${API_URL}/income/salary/distribution/${year}`,
    {
      headers: {
        "Authorization": `Bearer ${sessionStorage.getItem("token")}`
      }
    }
  );
  if (!response.ok) throw new Error(response.status);
  return response.json();
};