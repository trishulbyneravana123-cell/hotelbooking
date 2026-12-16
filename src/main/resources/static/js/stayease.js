document.addEventListener("DOMContentLoaded", () => {
  // Show subtle loading spinner on major form submissions
  const loader = document.getElementById("seGlobalLoader");
  document.querySelectorAll("form[data-loading='true']").forEach((form) => {
    form.addEventListener("submit", () => {
      if (loader && form.checkValidity()) {
        loader.classList.add("show");
      }
    });
  });

  // Auto-sync check-out date minimum to check-in + 1 day
  document.querySelectorAll("input[data-checkin-for]").forEach((checkInInput) => {
    const targetSelector = checkInInput.getAttribute("data-checkin-for");
    const checkOutInput = document.querySelector(targetSelector);
    if (!checkOutInput) return;

    const syncMinCheckOut = () => {
      if (!checkInInput.value) return;
      const d = new Date(checkInInput.value + "T00:00:00");
      d.setDate(d.getDate() + 1);
      const minOut = d.toISOString().split("T")[0];
      checkOutInput.min = minOut;
      if (!checkOutInput.value || checkOutInput.value <= checkInInput.value) {
        checkOutInput.value = minOut;
      }
    };
    checkInInput.addEventListener("change", syncMinCheckOut);
  });

  // Auto-dismiss alerts after 6 seconds
  setTimeout(() => {
    document.querySelectorAll(".alert.auto-dismiss").forEach((el) => {
      if (window.bootstrap && bootstrap.Alert) {
        bootstrap.Alert.getOrCreateInstance(el).close();
      }
    });
  }, 6000);
});
