(function () {
  var isEn = !!(window.DTT && DTT.lang === "en");
  var KEY = isEn ? "ditiantai-membership-consult" : "地天泰會員諮詢";
  var form = document.getElementById("consult-form");
  var errorEl = document.getElementById("form-error");
  var confirmEl = document.getElementById("form-confirm");
  if (!form || !errorEl || !confirmEl) return;

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.classList.remove("is-hidden");
  }
  function clearError() {
    errorEl.textContent = "";
    errorEl.classList.add("is-hidden");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();
    var name = document.getElementById("field-name").value.trim();
    var contact = document.getElementById("field-contact").value.trim();
    var question = document.getElementById("field-question").value.trim();
    var topicEl = form.querySelector('input[name="topic"]:checked') || form.querySelector('input[name="seat"]:checked');
    var topic = topicEl ? topicEl.value : "";
    if (!contact && !question) {
      showError(isEn
        ? "Please fill in at least a contact method or the question you would like to discuss."
        : "請至少填寫聯絡方式或想談的問題，其中一項。");
      return;
    }
    var d = new Date();
    function p(n) { return n < 10 ? "0" + n : String(n); }
    var record = {
      name: name,
      contact: contact,
      question: question,
      topic: topic,
      seat: topic,
      date: d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate())
    };
    try { localStorage.setItem(KEY, JSON.stringify(record)); } catch (err) {}
    form.classList.add("is-hidden");
    confirmEl.classList.remove("is-hidden");
  });
})();
