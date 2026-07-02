/* ============================================================
   Vehicle & Person Registry — COMP1004
   Supabase backend, vanilla JS frontend
   ============================================================ */

// ── Supabase init ───────────────────────────────────────────
const SUPABASE_URL  = "https://xyzabcdefghijklmn.supabase.co";
const SUPABASE_KEY  = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder";

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── Helpers ─────────────────────────────────────────────────
function showStatus(el, message, type = "info") {
  el.textContent = message;
  el.className   = `status-msg visible ${type}`;
}

function clearStatus(el) {
  el.className   = "status-msg";
  el.textContent = "";
}

function escapeHTML(str) {
  if (str == null) return "—";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Person Search (index.html) ───────────────────────────────
function initPersonSearch() {
  const input  = document.getElementById("person-input");
  const btn    = document.getElementById("person-search-btn");
  const status = document.getElementById("person-status");
  const tbody  = document.getElementById("person-tbody");

  if (!input) return;

  async function doSearch() {
    const query = input.value.trim();
    if (!query) {
      showStatus(status, "Please enter a name to search.", "error");
      return;
    }

    clearStatus(status);
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Searching…';
    tbody.innerHTML = "";

    const { data, error } = await db
      .from("people")
      .select(`
        id,
        name,
        dob,
        address,
        vehicles (id)
      `)
      .ilike("name", `%${query}%`)
      .order("name");

    btn.disabled = false;
    btn.textContent = "Search";

    if (error) {
      showStatus(status, `Error: ${error.message}`, "error");
      return;
    }

    if (!data || data.length === 0) {
      showStatus(status, "No people found matching that name.", "info");
      return;
    }

    showStatus(status, `${data.length} result${data.length === 1 ? "" : "s"} found.`, "success");

    tbody.innerHTML = data.map(p => `
      <tr>
        <td>${escapeHTML(p.id)}</td>
        <td>${escapeHTML(p.name)}</td>
        <td>${p.dob ? escapeHTML(p.dob) : "—"}</td>
        <td>${p.address ? escapeHTML(p.address) : "—"}</td>
        <td>${p.vehicles ? p.vehicles.length : 0}</td>
      </tr>
    `).join("");
  }

  btn.addEventListener("click", doSearch);
  input.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
}

// ── Vehicle Search (vehicle.html) ───────────────────────────
function initVehicleSearch() {
  const licenceInput = document.getElementById("licence-input");
  const licenceBtn   = document.getElementById("licence-search-btn");
  const regInput     = document.getElementById("reg-input");
  const regBtn       = document.getElementById("reg-search-btn");
  const status       = document.getElementById("vehicle-status");
  const resultsCard  = document.getElementById("vehicle-results-card");
  const tbody        = document.getElementById("vehicle-tbody");

  if (!licenceInput) return;

  async function searchVehicles(column, value) {
    if (!value) {
      showStatus(status, "Please enter a value to search.", "error");
      return;
    }

    clearStatus(status);
    resultsCard.classList.add("hidden");
    tbody.innerHTML = "";

    const { data, error } = await db
      .from("vehicles")
      .select(`
        id,
        registration,
        licence_plate,
        make,
        model,
        year,
        people ( name )
      `)
      .eq(column, value.trim());

    if (error) {
      showStatus(status, `Error: ${error.message}`, "error");
      return;
    }

    if (!data || data.length === 0) {
      showStatus(status, "No vehicles found.", "info");
      return;
    }

    showStatus(status, `${data.length} vehicle${data.length === 1 ? "" : "s"} found.`, "success");
    resultsCard.classList.remove("hidden");

    tbody.innerHTML = data.map(v => `
      <tr>
        <td>${escapeHTML(v.id)}</td>
        <td>${escapeHTML(v.registration)}</td>
        <td>${escapeHTML(v.licence_plate)}</td>
        <td>${escapeHTML(v.make)}</td>
        <td>${escapeHTML(v.model)}</td>
        <td>${escapeHTML(v.year)}</td>
        <td>${v.people ? escapeHTML(v.people.name) : "—"}</td>
      </tr>
    `).join("");
  }

  licenceBtn.addEventListener("click", () =>
    searchVehicles("licence_plate", licenceInput.value));
  licenceInput.addEventListener("keydown", e => {
    if (e.key === "Enter") searchVehicles("licence_plate", licenceInput.value);
  });

  regBtn.addEventListener("click", () =>
    searchVehicles("registration", regInput.value));
  regInput.addEventListener("keydown", e => {
    if (e.key === "Enter") searchVehicles("registration", regInput.value);
  });
}

// ── Add Vehicle (add.html) ───────────────────────────────────
function initAddVehicle() {
  const form            = document.getElementById("add-vehicle-form");
  const status          = document.getElementById("form-status");
  const ownerRadios     = document.querySelectorAll('input[name="owner-type"]');
  const ownerSection    = document.getElementById("owner-search-section");
  const newSection      = document.getElementById("new-person-section");
  const ownerSearchInput = document.getElementById("owner-search-input");
  const ownerSearchBtn  = document.getElementById("owner-search-btn");
  const ownerList       = document.getElementById("owner-results-list");
  const selectedOwnerId = document.getElementById("selected-owner-id");
  const selectedOwnerDisplay = document.getElementById("selected-owner-display");
  const submitBtn       = document.getElementById("submit-btn");

  if (!form) return;

  // Toggle owner sections based on radio
  ownerRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      ownerSection.classList.toggle("hidden", radio.value !== "existing");
      newSection.classList.toggle("hidden", radio.value !== "new");
      if (radio.value !== "existing") {
        selectedOwnerId.value = "";
        selectedOwnerDisplay.textContent = "";
        ownerList.innerHTML = "";
      }
    });
  });

  // Owner search
  async function searchOwner() {
    const q = ownerSearchInput.value.trim();
    if (!q) return;

    ownerList.innerHTML = "<li>Searching…</li>";

    const { data, error } = await db
      .from("people")
      .select("id, name")
      .ilike("name", `%${q}%`)
      .limit(10);

    if (error || !data || data.length === 0) {
      ownerList.innerHTML = "<li>No results.</li>";
      return;
    }

    ownerList.innerHTML = data.map(p =>
      `<li role="option" data-id="${p.id}" tabindex="0">${escapeHTML(p.name)} (ID ${p.id})</li>`
    ).join("");

    ownerList.querySelectorAll("li[data-id]").forEach(li => {
      const selectPerson = () => {
        selectedOwnerId.value = li.dataset.id;
        selectedOwnerDisplay.textContent = `✓ Selected: ${li.textContent}`;
        ownerList.querySelectorAll("li").forEach(l => l.removeAttribute("aria-selected"));
        li.setAttribute("aria-selected", "true");
      };
      li.addEventListener("click", selectPerson);
      li.addEventListener("keydown", e => { if (e.key === "Enter") selectPerson(); });
    });
  }

  ownerSearchBtn.addEventListener("click", searchOwner);
  ownerSearchInput.addEventListener("keydown", e => { if (e.key === "Enter") searchOwner(); });

  // Form submit
  form.addEventListener("submit", async e => {
    e.preventDefault();
    clearStatus(status);

    const reg     = form.reg.value.trim();
    const licence = form.licence.value.trim();
    const make    = form.make.value.trim();
    const model   = form.model.value.trim();
    const year    = parseInt(form.year.value, 10);
    const ownerType = form.querySelector('input[name="owner-type"]:checked').value;

    // Validation
    if (!reg || !licence || !make || !model || isNaN(year)) {
      showStatus(status, "Please fill in all required vehicle fields.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Saving…';

    let ownerId = null;

    try {
      // Create new person if needed
      if (ownerType === "new") {
        const newName = form["new-name"].value.trim();
        if (!newName) {
          showStatus(status, "Please enter the new owner's name.", "error");
          return;
        }
        const newDob     = form["new-dob"].value || null;
        const newAddress = form["new-address"].value.trim() || null;

        const { data: personData, error: personErr } = await db
          .from("people")
          .insert({ name: newName, dob: newDob, address: newAddress })
          .select("id")
          .single();

        if (personErr) throw new Error(`Could not create person: ${personErr.message}`);
        ownerId = personData.id;
      } else if (ownerType === "existing") {
        ownerId = selectedOwnerId.value ? parseInt(selectedOwnerId.value, 10) : null;
        if (!ownerId) {
          showStatus(status, "Please select an existing owner.", "error");
          return;
        }
      }

      // Insert vehicle
      const { error: vehicleErr } = await db
        .from("vehicles")
        .insert({
          registration:  reg,
          licence_plate: licence,
          make,
          model,
          year,
          owner_id: ownerId
        });

      if (vehicleErr) throw new Error(`Could not add vehicle: ${vehicleErr.message}`);

      showStatus(status, `Vehicle ${reg} added successfully.`, "success");
      form.reset();
      ownerSection.classList.add("hidden");
      newSection.classList.add("hidden");
      selectedOwnerId.value = "";
      selectedOwnerDisplay.textContent = "";
      ownerList.innerHTML = "";

    } catch (err) {
      showStatus(status, err.message, "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Add Vehicle";
    }
  });
}
