const elements = {
  language: document.getElementById("language"),
  currency: document.getElementById("currency"),
  campaignStart: document.getElementById("campaignStart"),
  campaignEnd: document.getElementById("campaignEnd"),
  totalRevenue: document.getElementById("totalRevenue"),
  avgOrderValue: document.getElementById("avgOrderValue"),
  leadResponseRate: document.getElementById("leadResponseRate"),
  prospectResponseRate: document.getElementById("prospectResponseRate"),
  leadResponseRateLabel: document.getElementById("leadResponseRateLabel"),
  prospectResponseRateLabel: document.getElementById("prospectResponseRateLabel"),
  prospectsValue: document.getElementById("prospectsValue"),
  leadsValue: document.getElementById("leadsValue"),
  customersValue: document.getElementById("customersValue"),
  prospectsPct: document.getElementById("prospectsPct"),
  leadsPct: document.getElementById("leadsPct"),
  customersPct: document.getElementById("customersPct"),
  leadsBar: document.getElementById("leadsBar"),
  customersBar: document.getElementById("customersBar"),
  chartArea: document.getElementById("chartArea")
};

let activeMonth = 3;

function getMonthsCount() {
  const start = new Date(elements.campaignStart.value);
  const end = new Date(elements.campaignEnd.value);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return 6;
  }

  const diffMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;

  return Math.max(1, Math.min(12, diffMonths));
}

function calculateMetrics() {
  const revenue = Math.max(0, parseFloat(elements.totalRevenue.value) || 0);
  const avgOrder = Math.max(1, parseFloat(elements.avgOrderValue.value) || 1);
  const leadRate = Math.max(1, Math.min(100, parseFloat(elements.leadResponseRate.value) || 40));
  const prospectRate = Math.max(1, Math.min(100, parseFloat(elements.prospectResponseRate.value) || 20));

  // Формула 01: Клиенти = Оборот / Средна стойност на поръчка
  const customers = Math.ceil(revenue / avgOrder);

  // Формула 02: Потенциални клиенти = Клиенти * 100 / Процент на отговорите от потенциални клиенти
  const leads = Math.ceil((customers * 100) / leadRate);

  // Формула 03: Контакти = Потенциални клиенти * 100 / Процент на отговорите от контакти
  const prospects = Math.ceil((leads * 100) / prospectRate);

  const leadsSharePct = prospects > 0 ? Math.round((leads / prospects) * 100) : 0;
  const customersSharePct = prospects > 0 ? Math.max(1, Math.round((customers / prospects) * 100)) : 0;

  elements.leadResponseRateLabel.textContent = `${leadRate.toFixed(2)}%`;
  elements.prospectResponseRateLabel.textContent = `${prospectRate.toFixed(2)}%`;

  elements.prospectsValue.textContent = prospects;
  elements.leadsValue.textContent = leads;
  elements.customersValue.textContent = customers;

  elements.prospectsPct.textContent = "100%";
  elements.leadsPct.textContent = `${leadsSharePct}%`;
  elements.customersPct.textContent = `${customersSharePct}%`;

  if (elements.leadsBar) {
    elements.leadsBar.style.width = `${Math.min(100, leadsSharePct)}%`;
  }
  if (elements.customersBar) {
    elements.customersBar.style.width = `${Math.min(100, customersSharePct)}%`;
  }

  renderChart(prospects, leads, customers);
}

function renderChart(totalProspects, totalLeads, totalCustomers) {
  const monthsCount = getMonthsCount();
  if (activeMonth > monthsCount) {
    activeMonth = monthsCount;
  }

  elements.chartArea.innerHTML = "";

  for (let month = 1; month <= monthsCount; month++) {
    const progress = month / monthsCount;
    const monthProspects = Math.round(totalProspects * progress);
    const monthLeads = Math.round(totalLeads * progress);
    const monthCustomers = Math.round(totalCustomers * progress);

    const row = document.createElement("div");
    row.className = "month-row";

    const label = document.createElement("div");
    label.className = "month-label";
    label.textContent = `${month} -`;

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${Math.max(8, Math.round(progress * 100))}%`;

    fill.addEventListener("click", () => {
      activeMonth = month;
      calculateMetrics();
    });

    if (month === activeMonth) {
      const tooltip = document.createElement("div");
      tooltip.className = "tooltip-box";
      tooltip.innerHTML = `
        <div>Month #${month}</div>
        <div>Prospects: ${monthProspects}</div>
        <div>Leads: ${monthLeads}</div>
        <div>Customers: ${monthCustomers}</div>
      `;
      fill.appendChild(tooltip);
    }

    track.appendChild(fill);
    row.appendChild(label);
    row.appendChild(track);
    elements.chartArea.appendChild(row);
  }
}

[
  elements.language,
  elements.currency,
  elements.campaignStart,
  elements.campaignEnd,
  elements.totalRevenue,
  elements.avgOrderValue,
  elements.leadResponseRate,
  elements.prospectResponseRate
].forEach((input) => {
  input.addEventListener("input", calculateMetrics);
  input.addEventListener("change", calculateMetrics);
});

calculateMetrics();
