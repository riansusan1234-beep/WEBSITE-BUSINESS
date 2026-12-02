// Enquiry tray: pick items from the menu, add your details, and get a ready-to-send Instagram message.
(function () {
  var tray = document.getElementById("tray");
  if (!tray) { return; }
  var emptyEl = document.getElementById("tray-empty");
  var nameEl = document.getElementById("name");
  var phoneEl = document.getElementById("phone");
  var placeEl = document.getElementById("place");
  var howEl = document.getElementById("how");
  var dateEl = document.getElementById("date");
  var notesEl = document.getElementById("notes");
  var message = document.getElementById("message");
  var copyBtn = document.getElementById("copy");
  var statusEl = document.getElementById("status");
  var items = [];
  var touched = false;

  // Orders need at least 1 week's notice, so the earliest date is 7 days from today.
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var soon = new Date();
  soon.setDate(soon.getDate() + 7);
  var minDate = soon.getFullYear() + "-" + pad(soon.getMonth() + 1) + "-" + pad(soon.getDate());
  dateEl.min = minDate;

  // Draw the list of chosen items, each with a quantity box and a remove button.
  function render() {
    tray.innerHTML = "";
    items.forEach(function (it, i) {
      var li = document.createElement("li");
      li.className = "list-group-item d-flex align-items-center gap-2 px-0";
      var label = document.createElement("span");
      label.className = "me-auto";
      label.textContent = it.name;
      var qty = document.createElement("input");
      qty.type = "number"; qty.min = "1"; qty.value = it.qty;
      qty.className = "form-control qty-input";
      qty.setAttribute("aria-label", "Quantity of " + it.name);
      qty.addEventListener("input", function () { it.qty = Math.max(1, parseInt(qty.value, 10) || 1); touched = true; update(); });
      var remove = document.createElement("button");
      remove.type = "button"; remove.className = "btn btn-brand-outline btn-sm";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + it.name);
      remove.addEventListener("click", function () { items.splice(i, 1); touched = true; render(); });
      li.appendChild(label); li.appendChild(qty); li.appendChild(remove);
      tray.appendChild(li);
    });
    emptyEl.classList.toggle("d-none", items.length > 0);
    update();
  }

  // Check the details and either list what is missing or build the message.
  function update() {
    var problems = [];
    var hasCake = items.some(function (it) { return it.cake; });
    if (!items.length) { problems.push("Add at least one item from the menu."); }
    if (!nameEl.value.trim()) { problems.push("Enter your name."); }
    if (!dateEl.value || dateEl.value < minDate) { problems.push("Choose a date at least 1 week from today."); }
    if (hasCake && placeEl.value === "outside") { problems.push("Cakes are sold only in Kerala. Remove the cake or change your location."); }
    if (problems.length) {
      message.value = "";
      copyBtn.disabled = true;
      statusEl.textContent = touched ? problems.join(" ") : "Add items from the menu, then fill in your details.";
      return;
    }
    var when = new Date(dateEl.value + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    var lines = ["Hi krs_anthe_mum, I would like to enquire about an order.", "Items:"];
    items.forEach(function (it) { lines.push("- " + it.qty + " x " + it.name); });
    lines.push("Name: " + nameEl.value.trim());
    if (phoneEl.value.trim()) { lines.push("Phone: " + phoneEl.value.trim()); }
    lines.push("Location: " + (placeEl.value === "kerala" ? "Kerala" : "outside Kerala, in India"));
    lines.push("Delivery or pickup: " + howEl.value);
    lines.push("Needed by: " + when);
    if (notesEl.value.trim()) { lines.push("Notes: " + notesEl.value.trim()); }
    lines.push("Please confirm the price and whether delivery or pickup works for my area.");
    message.value = lines.join("\n");
    copyBtn.disabled = false;
    statusEl.textContent = "";
  }

  // Copy the message so it can be pasted into an Instagram message.
  function copyMessage() {
    var done = function () { statusEl.textContent = "Message copied. Open Instagram and paste it into a message."; };
    var fail = function () { statusEl.textContent = "Could not copy. Select the message and copy it yourself."; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(message.value).then(done, fail);
    } else {
      try { message.select(); document.execCommand("copy"); done(); } catch (e) { fail(); }
    }
  }

  // "Add to enquiry" buttons on the menu: add the item, or raise its quantity by one.
  Array.prototype.forEach.call(document.querySelectorAll(".add"), function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-id");
      var found = items.filter(function (it) { return it.id === id; })[0];
      if (found) { found.qty += 1; } else { items.push({ id: id, name: btn.getAttribute("data-name"), qty: 1, cake: btn.hasAttribute("data-cake") }); }
      touched = true;
      render();
      statusEl.textContent = "Added: " + btn.getAttribute("data-name") + ". Scroll down to send your enquiry.";
    });
  });
  document.getElementById("clear").addEventListener("click", function () { items = []; render(); });
  [nameEl, phoneEl, placeEl, howEl, dateEl, notesEl].forEach(function (el) { el.addEventListener("input", function () { touched = true; update(); }); });
  copyBtn.addEventListener("click", copyMessage);
  render();
})();
