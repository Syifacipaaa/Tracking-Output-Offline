document.addEventListener("DOMContentLoaded", () => {
  const headerRow = document.getElementById("headerRow");
  const outputTable = document.getElementById("outputTable");
  const shiftSelect = document.getElementById("shiftSelect");
  const lemburSelect = document.getElementById("lemburSelect");
  const modelSelect = document.getElementById("modelSelect");
  const grandTotalOutput = document.getElementById("grandTotalOutput"); // pastikan di HTML ada
  const grandTotalDefect = document.getElementById("grandTotalDefect"); // pastikan di HTML ada
  const addRowBtn = document.getElementById("addRowBtn");

  if (!headerRow) return;

  // --- Buat daftar jam kerja sesuai shift dan lembur ---
  function generateHours(shift, lembur) {
    const hours = [];
    let start = shift === "1" ? 7 : 20;
    for (let i = 0; i < 9 + parseInt(lembur || 0); i++) {
      let h1 = (start + i) % 24;
      let h2 = (start + i + 1) % 24;
      hours.push(`${h1.toString().padStart(2, "0")}.00 - ${h2.toString().padStart(2, "0")}.00`);
    }
    return hours;
  }

  // --- Render ulang tabel saat shift/lembur berubah ---
  function renderTable() {
    const shift = shiftSelect.value;
    const lembur = lemburSelect.value;
    const hours = generateHours(shift, lembur);

    // Header tabel
    let headerHTML = `<tr>
      <th rowspan="2" class="border p-2">No</th>
      <th rowspan="2" class="border p-2">Nama Operator</th>
      <th rowspan="2" class="border p-2">Model Sepatu</th>`;
    hours.forEach((h) => headerHTML += `<th colspan="2" class="border p-2 text-center">${h}</th>`);
    headerHTML += `<th rowspan="2" class="border p-2 font-semibold">Total Output OK</th>
                   <th rowspan="2" class="border p-2 font-semibold">Total Defect</th>
                   <th rowspan="2" class="border p-2 font-semibold">RFT (%)</th></tr>`;

    // Sub-header untuk Output OK / Defect per jam
    headerHTML += `<tr>`;
    hours.forEach(() => headerHTML += `<th class="border p-2">Output OK</th><th class="border p-2">Defect</th>`);
    headerHTML += `</tr>`;

    headerRow.innerHTML = headerHTML;
    outputTable.innerHTML = "";
    addRow();
  }

  // --- Tambah baris operator baru ---
  function addRow() {
    const shift = shiftSelect.value;
    const lembur = lemburSelect.value;
    const hours = generateHours(shift, lembur);
    const rowNum = outputTable.querySelectorAll("tr").length + 1;

    const row = document.createElement("tr");

    let rowHTML = `<td class="border p-2">${rowNum}</td>
                   <td class="border p-2"><input type="text" class="w-full border rounded p-1 operator" placeholder="Nama Operator"></td>
                   <td class="border p-2">${modelSelect.value}</td>`;

    // Tambahkan input per jam: Output OK dan Defect
    hours.forEach(() => {
      rowHTML += `<td class="border p-2"><input type="number" min="0" class="w-16 text-center border rounded output-ok" value="0"></td>
                  <td class="border p-2"><input type="number" min="0" class="w-16 text-center border rounded defect" value="0"></td>`;
    });

    rowHTML += `<td class="border p-2 font-semibold total-output">0</td>
                <td class="border p-2 font-semibold total-defect">0</td>
                <td class="border p-2 rft-cell">0%</td>`;

    row.innerHTML = rowHTML;
    outputTable.appendChild(row);

    // --- Event listener untuk update totals dan RFT ---
    const outputInputs = row.querySelectorAll(".output-ok");
    const defectInputs = row.querySelectorAll(".defect");
    const totalOutputCell = row.querySelector(".total-output");
    const totalDefectCell = row.querySelector(".total-defect");
    const rftCell = row.querySelector(".rft-cell");

    function updateRow() {
      let totalOutput = 0;
      outputInputs.forEach(inp => totalOutput += parseInt(inp.value) || 0);
      totalOutputCell.textContent = totalOutput;

      let totalDefect = 0;
      defectInputs.forEach(inp => totalDefect += parseInt(inp.value) || 0);
      totalDefectCell.textContent = totalDefect;

      const rft = totalOutput + totalDefect > 0 ? ((totalOutput / (totalOutput + totalDefect)) * 100).toFixed(2) : 0;
      rftCell.textContent = rft + "%";

      updateGrandTotal();
    }

    outputInputs.forEach(inp => inp.addEventListener("input", updateRow));
    defectInputs.forEach(inp => inp.addEventListener("input", updateRow));
  }

  // --- Hitung Grand Total ---
  function updateGrandTotal() {
    let grandOutput = 0;
    let grandDefect = 0;

    outputTable.querySelectorAll("tr").forEach(row => {
      const totalOutput = parseInt(row.querySelector(".total-output").textContent) || 0;
      const totalDefect = parseInt(row.querySelector(".total-defect").textContent) || 0;
      grandOutput += totalOutput;
      grandDefect += totalDefect;
    });

    if (grandTotalOutput) grandTotalOutput.textContent = grandOutput;
    if (grandTotalDefect) grandTotalDefect.textContent = grandDefect;
  }

  // --- Event shift / lembur ---
  shiftSelect.addEventListener("change", renderTable);
  lemburSelect.addEventListener("change", renderTable);
  addRowBtn.addEventListener("click", addRow);

  // Render pertama kali
  renderTable();
});
