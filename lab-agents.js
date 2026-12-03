/* BrightCart 2025 sample data from the Agentic UI tutorial, shared by the lab scenes. */
window.brightCart = (() => {
  const sales = [
    { region: "West", revenue: 335317.7, color: "#ac99ff" },
    { region: "East", revenue: 296942.25, color: "#75e1d6" },
    { region: "North", revenue: 185133.55, color: "#ffb884" },
    { region: "South", revenue: 143662.7, color: "#79adff" },
  ];
  const total = sales.reduce((sum, s) => sum + s.revenue, 0);
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });
  return { sales, total, money };
})();
