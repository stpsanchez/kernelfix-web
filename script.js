const KERNELFIX_WHATSAPP_NUMBER = "573132179296";

const state = {
  step: 1,
  powerStatus: "Sí enciende",
  deviceType: "Portátil",
  placeType: "Casa",
  addressZone: "",
  timePref: "Mañana (8:00 a. m. - 12:00 m.)",
  datePref: "",
  contactName: "",
  contactPhone: ""
};

const stepContentEl = document.getElementById("stepContent");
const prevBtn = document.getElementById("prevStepBtn");
const nextBtn = document.getElementById("nextStepBtn");
const summaryBox = document.getElementById("summaryBox");
const messagePreview = document.getElementById("messagePreview");
const whatsappLink = document.getElementById("whatsappLink");
const copyBtn = document.getElementById("copyMessageBtn");
const copyStatus = document.getElementById("copyStatus");
const stepperItems = document.querySelectorAll(".step-indicator");

function validateAddress(rawValue) {
  const value = (rawValue || "").trim();

  if (!value) {
    return "Escribe una dirección de referencia para continuar (ej. Carrera 103 # 159-78).";
  }

  if (value.length < 7) {
    return "La dirección es muy corta. Incluye vía o sector y número (ej. Calle 63 # 15-20).";
  }

  const hasAddressKeyword =
    /\b(calle|cll|cl|carrera|cra|cr|k|transversal|tv|tr|diagonal|dg|diag|avenida|av|autopista|aut|manzana|mz|lote|vereda|barrio|localidad|conjunto|conj|edificio|ed|apto|casa|local|km)\b/i.test(
      value
    );
  const hasNumberOrNomenclatura = /\d/.test(value);

  if (!hasAddressKeyword || !hasNumberOrNomenclatura) {
    return "Ingresa una dirección válida con tipo de vía/sector y números (ej. Carrera 103 # 159-78 o Barrio Chapinero # 45).";
  }

  return "";
}

function showAddressError(message) {
  const input = document.getElementById("addressZoneInput");
  const errorEl = document.getElementById("addressError");
  if (!input || !errorEl) return;

  if (message) {
    input.classList.add("input-error");
    errorEl.textContent = message;
  } else {
    input.classList.remove("input-error");
    errorEl.textContent = "";
  }
}

function updateStepper() {
  stepperItems.forEach((el) => {
    const s = Number(el.dataset.step);
    el.classList.remove("active", "done");
    if (s === state.step) el.classList.add("active");
    else if (s < state.step) el.classList.add("done");
  });
}

function buildWhatsappMessage() {
  const scheduleText = [state.datePref || "Fecha por definir", state.timePref]
    .filter(Boolean)
    .join(" · ");

  return [
    "Hola KernelFix, quiero agendar mi llamada de $35.000:",
    `- Equipo: ${state.deviceType} (${state.powerStatus})`,
    `- Lugar: ${state.placeType}${state.addressZone ? " — " + state.addressZone : ""}`,
    `- Fecha y franja horaria de llamada: ${scheduleText}`,
    `- Contacto: ${state.contactName || "Sin nombre"} (${state.contactPhone || "Sin teléfono"})`
  ].join("\n");
}

function renderStep() {
  updateStepper();
  summaryBox.hidden = state.step !== 4;
  prevBtn.disabled = state.step === 1;
  nextBtn.textContent = state.step === 4 ? "Actualizar mensaje" : "Siguiente";

  if (state.step === 1) {
    const options = [
      "Sí enciende",
      "No enciende",
      "Enciende, pero no da imagen o se queda pegado"
    ];
    stepContentEl.innerHTML = `
      <h3>Paso 1: ¿El computador enciende?</h3>
      <div class="option-list">
        ${options
          .map(
            (opt) => `
          <button type="button" class="option-btn ${state.powerStatus === opt ? "selected" : ""}" data-power="${opt}">
            ${opt}
          </button>`
          )
          .join("")}
      </div>
      <div class="field">
        <label for="deviceTypeInput">Tipo de equipo</label>
        <select id="deviceTypeInput">
          <option ${state.deviceType === "Portátil" ? "selected" : ""}>Portátil</option>
          <option ${state.deviceType === "Computador de escritorio" ? "selected" : ""}>Computador de escritorio</option>
          <option ${state.deviceType === "Todo en uno (All-in-One)" ? "selected" : ""}>Todo en uno (All-in-One)</option>
        </select>
      </div>
    `;

    stepContentEl.querySelectorAll("[data-power]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.powerStatus = btn.dataset.power;
        renderStep();
      });
    });

    document.getElementById("deviceTypeInput").addEventListener("change", (e) => {
      state.deviceType = e.target.value;
    });
  } else if (state.step === 2) {
    stepContentEl.innerHTML = `
      <h3>Paso 2: ¿Dónde estás?</h3>
      <div class="option-list">
        ${["Casa", "Negocio"]
          .map(
            (place) => `
          <button type="button" class="option-btn ${state.placeType === place ? "selected" : ""}" data-place="${place}">
            ${place}
          </button>`
          )
          .join("")}
      </div>
      <div class="field">
        <label for="addressZoneInput">Dirección de referencia (vía o barrio y número)</label>
        <input id="addressZoneInput" type="text" placeholder="Ej. Carrera 103 # 159-78" value="${state.addressZone}" />
        <div id="addressError" class="field-error" role="alert"></div>
      </div>
    `;

    stepContentEl.querySelectorAll("[data-place]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.placeType = btn.dataset.place;
        renderStep();
      });
    });

    const addressInput = document.getElementById("addressZoneInput");
    addressInput.addEventListener("input", (e) => {
      state.addressZone = e.target.value.trim();
      showAddressError("");
    });
  } else if (state.step === 3) {
    stepContentEl.innerHTML = `
      <h3>Paso 3: Agenda la fecha y la franja horaria de tu llamada</h3>
      <div class="field-grid">
        <div class="field">
          <label for="timePrefInput">Franja horaria</label>
          <select id="timePrefInput">
            <option ${state.timePref === "Mañana (8:00 a. m. - 12:00 m.)" ? "selected" : ""}>Mañana (8:00 a. m. - 12:00 m.)</option>
            <option ${state.timePref === "Tarde (12:00 m. - 5:00 p. m.)" ? "selected" : ""}>Tarde (12:00 m. - 5:00 p. m.)</option>
            <option ${state.timePref === "Final de tarde (5:00 p. m. - 7:30 p. m.)" ? "selected" : ""}>Final de tarde (5:00 p. m. - 7:30 p. m.)</option>
          </select>
        </div>
        <div class="field">
          <label for="datePrefInput">Fecha preferida</label>
          <input id="datePrefInput" type="date" value="${state.datePref}" />
        </div>
      </div>
    `;

    document.getElementById("timePrefInput").addEventListener("change", (e) => {
      state.timePref = e.target.value;
    });

    document.getElementById("datePrefInput").addEventListener("input", (e) => {
      state.datePref = e.target.value;
    });
  } else {
    stepContentEl.innerHTML = `
      <h3>Paso 4: Tus datos de contacto</h3>
      <div class="field-grid">
        <div class="field">
          <label for="contactNameInput">Tu nombre</label>
          <input id="contactNameInput" type="text" placeholder="Ej. Camila Rojas" value="${state.contactName}" />
        </div>
        <div class="field">
          <label for="contactPhoneInput">Teléfono o WhatsApp</label>
          <input id="contactPhoneInput" type="tel" placeholder="Ej. 300 000 0000" value="${state.contactPhone}" />
        </div>
      </div>
    `;

    document.getElementById("contactNameInput").addEventListener("input", (e) => {
      state.contactName = e.target.value.trim();
      refreshSummary();
    });

    document.getElementById("contactPhoneInput").addEventListener("input", (e) => {
      state.contactPhone = e.target.value.trim();
      refreshSummary();
    });

    refreshSummary();
  }
}

function refreshSummary() {
  const text = buildWhatsappMessage();
  messagePreview.textContent = text;
  whatsappLink.href = `https://wa.me/${KERNELFIX_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

prevBtn.addEventListener("click", () => {
  if (state.step > 1) {
    state.step -= 1;
    copyStatus.textContent = "";
    renderStep();
  }
});

nextBtn.addEventListener("click", () => {
  if (state.step === 2) {
    const addressInput = document.getElementById("addressZoneInput");
    const currentVal = addressInput ? addressInput.value : state.addressZone;
    const errorMsg = validateAddress(currentVal);
    if (errorMsg) {
      showAddressError(errorMsg);
      if (addressInput) addressInput.focus();
      return;
    }
    state.addressZone = currentVal.trim();
  }

  if (state.step < 4) {
    state.step += 1;
    copyStatus.textContent = "";
    renderStep();
  } else {
    refreshSummary();
  }
});

copyBtn.addEventListener("click", async () => {
  const text = buildWhatsappMessage();
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "Mensaje copiado al portapapeles.";
  } catch {
    copyStatus.textContent = "Selecciona el texto del resumen para copiarlo manualmente.";
  }
});

renderStep();