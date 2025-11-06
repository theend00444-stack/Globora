document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signinForm");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const password = document.getElementById("password").value.trim();

    // Проверка зарегистрированных пользователей
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(u => u.name === name && u.password === password);

    if (user || (name === "Elbek" && password === "0404")) {
      localStorage.setItem("currentUser", JSON.stringify(user || { name: "Elbek" }));
      alert(`Welcome, ${name}!`);
      window.location.href = "index.html";
    } else {
      alert("Access denied. Wrong name or code.");
    }
  });
});