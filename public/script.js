// Password input and confirm password input fields (guarded for pages that don't have them)
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

// Function to toggle password visibility
function toggleHideShow(inputField, eye) {
  let HideEye = document.getElementById(eye);
  const input = document.getElementById(inputField);

  if (input.type === "password") {
    input.type = "text";
    HideEye.classList.remove("fa-eye-slash");
    HideEye.classList.add("fa-eye");
  } else if (input.type === "text") {
    input.type = "password";
    HideEye.classList.add("fa-eye-slash");
    HideEye.classList.remove("fa-eye");
  }
}

// Function to show or hide the eye icon based on input field content
function handleHideShow(inputField) {
  const hideShow = document.getElementById(inputField);
  // guard missing elements
  const pwdVal = passwordInput ? passwordInput.value.length : 0;
  const confirmVal = confirmPasswordInput
    ? confirmPasswordInput.value.length
    : 0;
  if (hideShow) {
    if (pwdVal > 0 || confirmVal > 0) {
      hideShow.classList.remove("hidden");
    } else {
      hideShow.classList.add("hidden");
    }
  }
}

// Event listeners for input fields to manage eye icon visibility
if (passwordInput && confirmPasswordInput) {
  passwordInput.addEventListener("input", function () {
    handleHideShow("hideShow");

    if (passwordInput.value.length >= 6) {
      confirmPasswordInput.disabled = false;
      confirmPasswordInput.classList.remove("cursor-not-allowed");
    } else {
      confirmPasswordInput.disabled = true;
      confirmPasswordInput.classList.add("cursor-not-allowed");
      confirmPasswordInput.value = "";
      const hs2 = document.getElementById("hideShow2");
      if (hs2) hs2.classList.add("hidden");
    }
  });

  confirmPasswordInput.addEventListener("input", function () {
    handleHideShow("hideShow2");
  });
}

// Function to get users in local storage
function getUsers() {
  return localStorage.getItem("users")
    ? JSON.parse(localStorage.getItem("users"))
    : [];
}

// Function to set users in local storage
function setUser(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Hash a password using SubtleCrypto SHA-256 and return hex string
async function hashPassword(password) {
  const enc = new TextEncoder();
  const data = enc.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  // convert buffer to hex
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex;
}

function generateAccountNumber() {
  const users = getUsers();
  let accountNumber;
  do {
    accountNumber = "3" + Math.floor(100000000 + Math.random() * 9000000000);
  } while (users.some((u) => u.accountNumber === accountNumber));
  return accountNumber;
}

// Function to validate input fields on form submission
// Validate signup form and store hashed password. Returns true on success.
async function validateForm() {
  const fullNameEl = document.getElementById("full_name");
  const emailEl = document.getElementById("email");
  const fullName = fullNameEl ? fullNameEl.value.trim() : "";
  const email = emailEl ? emailEl.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";
  const confirmPassword = confirmPasswordInput
    ? confirmPasswordInput.value
    : "";
  const users = getUsers();

  // Regular expression for basic email validation
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;

  if (fullName === "") {
    alert("Full Name is required.");
    return false;
  }
  if (!emailPattern.test(email)) {
    alert("Please enter a valid email address.");
    return false;
  }
  if (!passwordPattern.test(password)) {
    alert(
      "Password must be at least 6 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character."
    );
    return false;
  }
  if (password !== confirmPassword) {
    alert("Passwords do not match.");
    return false;
  }

  // Check for duplicate email
  const emailExists = users.some((user) => user.email === email);
  if (emailExists) {
    alert("Email is already registered.");
    return false;
  }

  // Hash password and save user with passwordHash
  const hashed = await hashPassword(password);
  users.push({
    id: new Date(),
    fullName,
    email,
    password: hashed,
    accountNumber: generateAccountNumber(),
    balance: 2000,
    save: 0,
    transaction: [],
    createdAt: new Date().toISOString(),
  });
  setUser(users);
  alert("Registration successful!");
  window.location.href = "login.html";
  return true;
}

// Wire signup form submit (async) if present
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    const ok = await validateForm();
    if (ok) {
      alert("Registration successful!");
      window.location.href = "login.html";
    }
  });
}

// Login logic: guard DOM queries and attach handler if on login page
const loginEmailEl = document.getElementById("login_email");
const loginPasswordEl = document.getElementById("login_password");
const loginBtn = document.getElementById("loginBtn");

if (loginBtn && loginEmailEl && loginPasswordEl) {
  loginBtn.addEventListener("click", async function () {
    const email = loginEmailEl.value.trim();
    const password = loginPasswordEl.value;
    if (!email || !password) {
      alert("Please enter email and password.");
      return;
    }
    const users = getUsers();
    const user = users.find((u) => u.email === email);
    if (!user) {
      alert("No account found for this email.");
      return;
    }
    // Compute hash of entered password
    const hashedInput = await hashPassword(password);
    // Support legacy plain-text stored password (if any)
    const matches =
      (user.password && user.password === hashedInput) ||
      (user.password && user.password === password);
    if (matches) {
      // Simple session marker
      sessionStorage.setItem(
        "loggedInUser",
        JSON.stringify({
          email: user.email,
          fullName: user.fullName || "",
          accountNumber: user.accountNumber,
          transaction: user.transaction,
          saves: user.save,
          balance: user.balance,
        })
      );
      alert("Login successful!");
      // redirect to home (or dashboard)
      window.location.href = "dashboard.html";
    } else {
      alert("Incorrect password.");
    }
  });
}

const loggedInUser = sessionStorage.getItem("loggedInUser") ? JSON.parse(sessionStorage.getItem("loggedInUser")) : null;
console.log(loggedInUser)
let userInfo = document.getElementById("user-info");
if (userInfo) {
  if (!loggedInUser) {
    // not logged in, redirect to login page if not already there
    // if(!window.location.href.includes("login.html") && !window.location.href.includes("signup.html")){
    //   window.location.href = "login.html";
    // }
    window.location.href = "login.html";
  } else {
    // const user = JSON.parse(loggedInUser);
    userInfo.innerHTML = `
      <div class="ml-6 mt-4 ">
        <h2 class="text-2xl font-bold">Welcome, ${loggedInUser.fullName}</h2>
        <p ><strong>Account Number:</strong> ${loggedInUser.accountNumber}</p>
        <p><strong>Balance:</strong> <span id="balance_display">NGN ${loggedInUser.balance.toFixed(
          2
        )}</span></p>
        </div>
      `;
  }
}

function  logoutBtn() {
  sessionStorage.removeItem("loggedInUser");
  window.location.href = "login.html";
}

// const logoutBtn = document.getElementById("logout_button");
// if (logoutBtn) {
  // logoutBtn.addEventListener("click", function () {
  //   sessionStorage.removeItem("loggedInUser");
  //   window.location.href = "login.html";
  // });
// }

// const checkLoggedIn = () => {
//   const loggedInUser = sessionStorage.getItem("loggedInUser");
//   return loggedInUser ? JSON.parse(loggedInUser) : null;
// };
