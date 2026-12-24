(function () {
  var d = document.getElementById("payDlg"),
    $ = function (i) {
      return document.getElementById(i);
    },
    num = "";
  document.querySelectorAll("[data-pay]").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = b.dataset;
      num = s.num;
      $("payTitle").textContent = "Pay with " + s.pay;
      $("payImg").src = s.qr;
      $("payImg").alt = s.pay + " payment QR code";
      $("payNum").textContent = s.label + ": " + num;
      $("payCopy").textContent = "Copy " + (s.label === "Account" ? "account number" : "ID");
      $("paySave").href = s.qr;
      $("paySave").download = "nishchal-" + s.qr;
      d.showModal();
    });
  });
  $("payCopy").addEventListener("click", function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(num) : Promise.reject()).then(
      function () {
        b.textContent = "Copied";
      },
      function () {
        b.textContent = "Press and hold the number to copy";
      },
    );
  });
  $("payClose").addEventListener("click", function () {
    d.close();
  });
  d.addEventListener("click", function (e) {
    if (e.target === d) d.close();
  });
  addEventListener("hashchange", function () {
    if (d.open) d.close();
  });
})();
