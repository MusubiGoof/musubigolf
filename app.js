(function () {
  "use strict";
  var TIERS = [
    { n: 4, title: "Musubi Masterpiece", text: "Warm rice, glossy spam, crisp nori. Plan your round around it." },
    { n: 3, title: "Ono Grindz", text: "Really good. You'd happily grab another at the turn." },
    { n: 2, title: "Solid Snack", text: "Decent and filling. It does the job." },
    { n: 1, title: "Gas-Station Grade", text: "Cold, dry, or sad. Better than nothing, barely." },
    { n: 0, title: "No Musubi", text: "None on the menu, or not worth it. Pack your own." }
  ];
  var courses = (window.COURSES || []).slice();

  function icon(id) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }
  function stars(score) {
    var html = "";
    for (var i = 1; i <= 4; i++) {
      if (score === 0) html += icon(i === 1 ? "musubi-sad" : "musubi-ghost");
      else html += icon(i <= score ? "musubi" : "musubi-ghost");
    }
    return '<span class="musubis" role="img" aria-label="' + score + ' out of 4 musubi">' + html + "</span>";
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // hero
  var hero = document.getElementById("heroRow");
  hero.innerHTML = [1, 2, 3, 4].map(function () { return icon("musubi"); }).join("");
  document.getElementById("yr").textContent = new Date().getFullYear();

  // legend
  document.getElementById("legend").innerHTML = TIERS.map(function (t) {
    return '<div class="tier"><span class="num">' + t.n + " musubi</span>" + stars(t.n) +
      "<h3>" + esc(t.title) + "</h3><p>" + esc(t.text) + "</p></div>";
  }).join("");

  // chips
  var filter = "all";
  var chipsEl = document.getElementById("chips");
  var chipDefs = [["all", "All"], ["4", "4"], ["3", "3"], ["2", "2"], ["1", "1"], ["0", "0"]];
  chipsEl.innerHTML = chipDefs.map(function (c) {
    var ic = c[0] === "all" ? "" : icon(c[0] === "0" ? "musubi-sad" : "musubi");
    return '<button type="button" class="chip" data-f="' + c[0] + '" aria-pressed="' + (c[0] === "all") + '">' + ic + c[1] + "</button>";
  }).join("");
  chipsEl.addEventListener("click", function (e) {
    var b = e.target.closest("button.chip");
    if (!b) return;
    filter = b.getAttribute("data-f");
    Array.prototype.forEach.call(chipsEl.children, function (x) {
      x.setAttribute("aria-pressed", String(x === b));
    });
    render();
  });

  var q = document.getElementById("q"), sort = document.getElementById("sort");
  q.addEventListener("input", render);
  sort.addEventListener("change", render);

  function render() {
    var term = q.value.trim().toLowerCase();
    var list = courses.filter(function (c) {
      if (filter !== "all" && String(c.rating) !== filter) return false;
      return !term || (c.name + " " + c.location).toLowerCase().indexOf(term) !== -1;
    });
    var s = sort.value;
    list.sort(function (a, b) {
      if (s === "rating-desc") return b.rating - a.rating || a.name.localeCompare(b.name);
      if (s === "rating-asc") return a.rating - b.rating || a.name.localeCompare(b.name);
      if (s === "loc-asc") return a.location.localeCompare(b.location) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
    document.getElementById("grid").innerHTML = list.map(function (c) {
      return '<article class="card"><h3>' + esc(c.name) + '</h3><div class="loc">' + esc(c.location) + "</div>" +
        '<div class="rating-row">' + stars(c.rating) + '<span class="score' + (c.rating === 0 ? " zero" : "") + '">' + c.rating + " / 4 musubi</span></div>" +
        '<p class="note">' + esc(c.note) + "</p>" +
        (c.example ? '<span class="tag-ex">Example rating</span>' : "") + "</article>";
    }).join("");
    document.getElementById("empty").hidden = list.length > 0;
    document.getElementById("count").textContent = "Showing " + list.length + " of " + courses.length + " courses";
  }
  render();
})();
