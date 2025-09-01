// --- Utilities ---
const qs = (sel, el = document) => el.querySelector(sel);
const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
const api = {
  login: (body) =>
    fetch("https://reqres.in/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json().then((d) => (r.ok ? d : Promise.reject(d)))),
  register: (body) =>
    fetch("https://reqres.in/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json().then((d) => (r.ok ? d : Promise.reject(d)))),
  courses: () =>
    fetch("https://fakestoreapi.com/products").then((r) => r.json()),
  assignments: () =>
    fetch("https://jsonplaceholder.typicode.com/todos?_limit=20").then((r) =>
      r.json()
    ),
  profile: () => fetch("https://randomuser.me/api").then((r) => r.json()),
  forgot: (email) =>
    fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, type: "reset" }),
    }).then((r) => r.json()),
};

const toast = (msg, type = "info") => {
  const el = qs("#toast");
  el.className = `fixed bottom-4 right-4 px-4 py-3 rounded-xl text-sm shadow-lg ${
    type === "error"
      ? "bg-red-600 text-white"
      : type === "success"
      ? "bg-emerald-600 text-white"
      : "bg-gray-900 text-white"
  }`;
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 2500);
};

const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const load = (k, def = null) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? def;
  } catch {
    return def;
  }
};
const del = (k) => localStorage.removeItem(k);

// --- State ---
const state = {
  user: null,
  token: load("token"),
  remember: load("remember", false),
};

// --- Routing ---
const routes = {
  "#home": renderLanding,
  "#login": renderLogin,
  "#signup": renderSignup,
  "#forgot": renderForgot,
  "#app": renderDashboardHome,
  "#app/courses": renderCourses,
  "#app/assignments": renderAssignments,
  "#app/profile": renderProfile,
};

function navigate(hash) {
  if (!hash) hash = "#home";
  if (hash.startsWith("#app")) {
    if (!state.token) {
      location.hash = "#login";
      return;
    }
    qs("#app-shell").classList.remove("hidden");
    qs("#site-header").classList.add("hidden");
    qs("#views").classList.add("hidden");
    const view = routes[hash] || renderDashboardHome;
    view();
    highlightNav(hash);
  } else {
    // Public views
    qs("#app-shell").classList.add("hidden");
    qs("#site-header").classList.remove("hidden");
    qs("#views").classList.remove("hidden");
    const view = routes[hash] || renderLanding;
    view();
  }
}

window.addEventListener("hashchange", () => navigate(location.hash));

function highlightNav(hash) {
  qsa(".navlink").forEach((a) => {
    const active = a.getAttribute("data-route") === hash;
    a.classList.toggle("bg-indigo-600", active);
    a.classList.toggle("text-white", active);
  });
  const titleMap = {
    "#app": "Dashboard",
    "#app/courses": "Courses",
    "#app/assignments": "Assignments",
    "#app/profile": "Profile",
  };
  qs("#pageTitle").textContent = titleMap[hash] || "Dashboard";
}

// --- Views ---
function renderLanding() {
  qs("#views").innerHTML = `
        <section class="container mx-auto container-max px-4 py-16">
          <div class="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h1 class="text-4xl md:text-5xl font-bold leading-tight">Learn faster with a clean dashboard.</h1>
              <p class="mt-4 text-gray-600">Track courses, assignments, and progress in one place. Built with real public APIs.</p>
              <div class="mt-6 flex gap-3">
                <a href="#signup" class="px-5 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">Get Started</a>
                <a href="#login" class="px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200">I already have an account</a>
              </div>
            </div>
            <div class="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <img alt="dashboard mock" src="https://images.unsplash.com/photo-1551281044-8c3b9a99a1f2?q=80&w=1200&auto=format&fit=crop" class="rounded-xl"/>
            </div>
          </div>

          <div id="features" class="mt-20 grid md:grid-cols-3 gap-6">
            ${featureCard(
              "Real Data",
              "Courses, tasks, and profiles from public APIs."
            )}
            ${featureCard(
              "Responsive",
              "Designed mobile-first with Tailwind CSS."
            )}
            ${featureCard(
              "Reusable UI",
              "Buttons, cards, and nav built as components."
            )}
          </div>

          <div id="about" class="mt-20">
            <h2 class="text-2xl font-semibold">About</h2>
            <p class="mt-2 text-gray-600">This demo mirrors a real dashboard.</p>
          </div>

          <footer id="contact" class="mt-20 border-t border-gray-200 pt-6 text-sm text-gray-600 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <div>© <span id="yr"></span> EduFlow</div>
            <div class="flex gap-4">
              <a class="link" href="#about">About</a>
              <a class="link" href="#privacy">Privacy</a>
              <a class="link" href="#contact">Contact</a>
            </div>
          </footer>
        </section>
      `;
  qs("#yr").textContent = new Date().getFullYear();
}

function featureCard(title, desc) {
  return `
        <div class="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div class="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 grid place-items-center mb-4">★</div>
          <div class="font-semibold">${title}</div>
          <p class="text-gray-600 text-sm mt-1">${desc}</p>
        </div>
      `;
}

function renderLogin() {
  qs("#views").innerHTML = authShell(
    "Login",
    `
        <form id="loginForm" class="space-y-4">
          <div>
            <label class="text-sm font-medium">Email</label>
            <input required type="email" name="email" class="mt-1 w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="eve.holt@reqres.in" value="${
              state.remember?.email || ""
            }">
          </div>
          <div>
            <label class="text-sm font-medium">Password</label>
            <input required type="password" name="password" class="mt-1 w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="cityslicka">
          </div>
          <div class="flex items-center justify-between text-sm">
            <label class="inline-flex items-center gap-2">
              <input type="checkbox" name="remember" ${
                state.remember?.email ? "checked" : ""
              } class="rounded">
              Remember me
            </label>
            <a href="#forgot" class="link">Forgot password?</a>
          </div>
          <button class="w-full px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">Login</button>
          <p class="text-sm text-center">No account? <a class="link" href="#signup">Sign up</a></p>
        </form>
      `
  );

  qs("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get("email");
    const password = fd.get("password");
    const remember = fd.get("remember") === "on";
    try {
      const res = await api.login({ email, password });
      state.token = res.token;
      save("token", state.token);
      if (remember) {
        save("remember", { email });
      } else {
        del("remember");
      }
      toast("Logged in!", "success");
      location.hash = "#app";
    } catch (err) {
      toast(err.error || "Login failed", "error");
    }
  });
}

function renderSignup() {
  qs("#views").innerHTML = authShell(
    "Sign Up",
    `
        <form id="signupForm" class="space-y-4">
          <div>
            <label class="text-sm font-medium">Full Name</label>
            <input required type="text" name="name" class="mt-1 w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Jane Doe">
          </div>
          <div>
            <label class="text-sm font-medium">Email</label>
            <input required type="email" name="email" class="mt-1 w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="eve.holt@reqres.in">
          </div>
          <div>
            <label class="text-sm font-medium">Password</label>
            <input required type="password" name="password" class="mt-1 w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="pistol">
          </div>
          <div>
            <label class="text-sm font-medium">Confirm Password</label>
            <input required type="password" name="confirm" class="mt-1 w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="pistol">
          </div>
          <button class="w-full px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">Create account</button>
          <p class="text-sm text-center">Have an account? <a class="link" href="#login">Login</a></p>
        </form>
      `
  );

  qs("#signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const email = fd.get("email");
    const password = fd.get("password");
    const confirm = fd.get("confirm");
    if (password !== confirm) {
      toast("Passwords do not match", "error");
      return;
    }
    try {
      const res = await api.register({ email, password });
      state.token = res.token;
      save("token", state.token);
      toast("Account created!", "success");
      location.hash = "#app";
    } catch (err) {
      toast(err.error || "Sign up failed", "error");
    }
  });
}

function renderForgot() {
  qs("#views").innerHTML = authShell(
    "Reset Password",
    `
        <form id="forgotForm" class="space-y-4">
          <div>
            <label class="text-sm font-medium">Email</label>
            <input required type="email" name="email" class="mt-1 w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="you@example.com">
          </div>
          <button class="w-full px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">Send reset link</button>
          <p class="text-sm text-center">Remembered? <a class="link" href="#login">Back to login</a></p>
        </form>
      `
  );
  qs("#forgotForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api.forgot(fd.get("email"));
      toast("If this email exists, a reset link was sent.", "success");
      location.hash = "#login";
    } catch {
      toast("Something went wrong", "error");
    }
  });
}

function authShell(title, inner) {
  return `
        <section class="min-h-screen grid place-items-center p-4">
          <div class="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div class="flex items-center gap-2 mb-4">
              <div class="w-9 h-9 rounded-2xl bg-indigo-600 grid place-items-center text-white font-bold">E</div>
              <div class="font-semibold">EduFlow</div>
            </div>
            <h1 class="text-2xl font-semibold">${title}</h1>
            <p class="text-sm text-gray-600 mb-4">Use ReqRes sample credentials for success.</p>
            ${inner}
          </div>
        </section>
      `;
}

// --- Dashboard ---
async function renderDashboardHome() {
  const el = qs("#app-view");
  el.innerHTML = skeleton(3);
  try {
    const [courses, todos, prof] = await Promise.all([
      api.courses(),
      api.assignments(),
      api.profile(),
    ]);
    const completed = todos.filter((t) => t.completed).length;
    const pending = todos.length - completed;
    const name = `${prof.results[0].name.first} ${prof.results[0].name.last}`;
    const email = prof.results[0].email;
    const avatar = prof.results[0].picture.thumbnail;
    state.user = { name, email, avatar };
    qs("#topUserEmail").textContent = email;
    qs("#topUserEmail").classList.remove("hidden");
    const av = qs("#topUserAvatar");
    av.src = avatar;
    av.classList.remove("hidden");

    el.innerHTML = `
          <div class="grid md:grid-cols-3 gap-4">
            ${statCard("Enrolled Courses", courses.length)}
            ${statCard("Completed", completed)}
            ${statCard("Pending", pending)}
          </div>
          <div class="mt-6 grid md:grid-cols-2 gap-4">
            <div class="bg-white border border-gray-200 rounded-2xl p-4">
              <div class="font-semibold mb-3">Upcoming Deadlines</div>
              <ul class="space-y-2 max-h-64 overflow-auto pr-2">
                ${todos
                  .slice(0, 10)
                  .map(
                    (t) =>
                      `<li class="text-sm flex items-center gap-2"><span class="w-2 h-2 rounded-full ${
                        t.completed ? "bg-emerald-500" : "bg-amber-500"
                      }"></span>${escapeHtml(t.title)}</li>`
                  )
                  .join("")}
              </ul>
            </div>
            <div class="bg-white border border-gray-200 rounded-2xl p-4">
              <div class="font-semibold mb-3">Quick Courses</div>
              <div class="grid grid-cols-2 gap-3">
                ${courses
                  .slice(0, 4)
                  .map((c) => courseCardMini(c))
                  .join("")}
              </div>
            </div>
          </div>
        `;
  } catch (err) {
    el.innerHTML = errorBlock(err?.message || "Failed to load dashboard");
  }
}

async function renderCourses() {
  const el = qs("#app-view");
  el.innerHTML = skeleton(8);
  try {
    const data = await api.courses();
    el.innerHTML = `
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-semibold">Courses</h2>
            <input id="courseSearch" placeholder="Search title..." class="px-3 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div id="courseGrid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>
        `;
    const grid = qs("#courseGrid");
    const renderList = (items) =>
      (grid.innerHTML = items.map(courseCard).join(""));
    renderList(data);
    qs("#courseSearch").addEventListener("input", (e) => {
      const v = e.target.value.toLowerCase();
      renderList(data.filter((i) => i.title.toLowerCase().includes(v)));
    });
  } catch (err) {
    el.innerHTML = errorBlock("Failed to load courses");
  }
}

async function renderAssignments() {
  const el = qs("#app-view");
  el.innerHTML = skeleton(10);
  try {
    const todos = await api.assignments();
    el.innerHTML = `
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-semibold">Assignments</h2>
            <select id="statusFilter" class="px-3 py-2 rounded-xl border border-gray-300 text-sm">
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div class="bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <table class="w-full text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="text-left p-3">Title</th>
                  <th class="text-left p-3">Status</th>
                  <th class="text-left p-3">Action</th>
                </tr>
              </thead>
              <tbody id="todoRows"></tbody>
            </table>
          </div>
        `;
    const rows = qs("#todoRows");
    const renderRows = (items) =>
      (rows.innerHTML = items
        .map(
          (t) => `
          <tr class="border-t">
            <td class="p-3">${escapeHtml(t.title)}</td>
            <td class="p-3">${
              t.completed
                ? '<span class="px-2 py-1 rounded bg-emerald-100 text-emerald-700">Completed</span>'
                : '<span class="px-2 py-1 rounded bg-amber-100 text-amber-700">Pending</span>'
            }</td>
            <td class="p-3"><button class="px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200">View</button></td>
          </tr>
        `
        )
        .join(""));
    renderRows(todos);
    qs("#statusFilter").addEventListener("change", (e) => {
      const v = e.target.value;
      renderRows(
        todos.filter((t) =>
          v === "all" ? true : v === "completed" ? t.completed : !t.completed
        )
      );
    });
  } catch (err) {
    el.innerHTML = errorBlock("Failed to load assignments");
  }
}

async function renderProfile() {
  const el = qs("#app-view");
  el.innerHTML = skeleton(1);
  try {
    const prof = state.user
      ? {
          results: [
            {
              name: {
                first: state.user.name?.split(" ")[0] || "User",
                last: state.user.name?.split(" ")[1] || "",
              },
              email: state.user.email,
              picture: { large: state.user.avatar },
            },
          ],
        }
      : await api.profile();
    const r = prof.results[0];
    el.innerHTML = `
          <div class="bg-white border border-gray-200 rounded-2xl p-6 max-w-2xl">
            <div class="flex items-center gap-4">
              <img class="w-20 h-20 rounded-full" src="${
                r.picture.large || r.picture?.thumbnail || ""
              }" alt="avatar"/>
              <div>
                <div class="text-xl font-semibold">${r.name.first} ${
      r.name.last
    }</div>
                <div class="text-gray-600 text-sm">${r.email}</div>
              </div>
            </div>
            <form class="mt-6 grid sm:grid-cols-2 gap-4">
              <div>
                <label class="text-sm">First Name</label>
                <input class="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300" value="${
                  r.name.first
                }">
              </div>
              <div>
                <label class="text-sm">Last Name</label>
                <input class="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300" value="${
                  r.name.last
                }">
              </div>
              <div class="sm:col-span-2">
                <label class="text-sm">Email</label>
                <input class="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300" value="${
                  r.email
                }">
              </div>
              <div class="sm:col-span-2 flex gap-3">
                <button type="button" class="px-4 py-2 rounded-xl bg-gray-100">Cancel</button>
                <button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 text-white">Save (mock)</button>
              </div>
            </form>
          </div>
        `;
  } catch (err) {
    el.innerHTML = errorBlock("Failed to load profile");
  }
}

function skeleton(rows = 3) {
  return `<div class="space-y-3">${Array.from({ length: rows })
    .map(
      () =>
        `<div class=\"h-20 bg-gray-200/70 animate-pulse rounded-2xl\"></div>`
    )
    .join("")}</div>`;
}

function statCard(label, value) {
  return `
        <div class="bg-white border border-gray-200 rounded-2xl p-5">
          <div class="text-sm text-gray-500">${label}</div>
          <div class="mt-1 text-3xl font-semibold">${value}</div>
        </div>
      `;
}

function courseCardMini(c) {
  return `
        <div class="border border-gray-200 rounded-xl p-3 flex gap-3 bg-white">
          <img src="${
            c.image
          }" class="w-14 h-14 object-contain rounded-lg bg-gray-50 border" alt="thumb"/>
          <div class="text-sm">
            <div class="font-medium line-clamp-2">${escapeHtml(c.title)}</div>
            <div class="text-gray-500">$${c.price}</div>
          </div>
        </div>
      `;
}

function courseCard(c) {
  return `
        <div class="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col">
          <img src="${
            c.image
          }" class="w-full h-40 object-contain rounded-xl bg-gray-50 border" alt="course"/>
          <div class="mt-3 font-medium line-clamp-2">${escapeHtml(
            c.title
          )}</div>
          <div class="text-sm text-gray-600 mt-1">${escapeHtml(
            c.category
          )}</div>
          <div class="mt-3 flex items-center justify-between">
            <div class="font-semibold">$${c.price}</div>
            <button class="px-3 py-1 rounded-lg bg-indigo-600 text-white text-sm">View</button>
          </div>
        </div>
      `;
}

function errorBlock(msg) {
  return `<div class="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4">${escapeHtml(
    msg
  )}</div>`;
}

function escapeHtml(str) {
  return String(str).replace(
    /[&<>"']/g,
    (s) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[s])
  );
}

// --- Init ---
qs("#logoutBtn")?.addEventListener("click", () => {
  del("token");
  state.token = null;
  toast("Logged out");
  location.hash = "#home";
});
qsa(".navlink").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    location.hash = a.dataset.route;
  })
);

// Start
navigate(location.hash || "#home");
