
document.addEventListener("DOMContentLoaded", function () {
  const nav = document.querySelector("nav");

  if (!nav) {
    console.warn("GameOn: Navigation bar not found.");
    return;
  }

  // Prevent duplicate account icons
  if (document.querySelector(".account-nav")) return;

  const accountLink = document.createElement("a");

  accountLink.href = "account.html";
  accountLink.className = "account-nav";
  accountLink.title = "Account";
  accountLink.setAttribute("aria-label", "Account");

  accountLink.innerHTML = `
    <svg viewBox="0 0 24 24" width="22" height="22"
      fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="8" r="4"></circle>
      <path d="M5 21v-2a7 7 0 0 1 14 0v2"></path>
    </svg>
  `;

  const style = document.createElement("style");

  style.textContent = `
    .account-nav {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      padding: 9px;
      border-radius: 50%;
      text-decoration: none;
      transition: background 0.2s, color 0.2s;
    }

    .account-nav:hover {
      background: #30303c;
      color: #a78bfa;
    }
  `;

  document.head.appendChild(style);
  nav.appendChild(accountLink);
});
