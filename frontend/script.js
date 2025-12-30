const API_URL = "http://localhost:8000";
const MY_NAME = "Anantabh Sahu";

const input = document.getElementById("urlInput");
const btn = document.getElementById("shortenBtn");
const loading = document.getElementById("loading");
const errorEl = document.getElementById("error");
const resultEl = document.getElementById("result");

btn.addEventListener("click", async () => {
  const url = input.value.trim();
  errorEl.textContent = "";
  resultEl.innerHTML = "";
  loading.style.display = "block";
  btn.disabled = true;

  if (!url || !/^https?:\/\//i.test(url)) {
    errorEl.textContent = "Please enter a valid URL starting with http/https";
    loading.style.display = "none";
    btn.disabled = false;
    return;
  }

  try {
    const res = await fetch(`${API_URL}/shorten`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Intern-Challenge": MY_NAME,
      },
      body: JSON.stringify({ longUrl: url }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Failed to shorten");
    }

    const shortLink = `${API_URL}/${data.shortCode}`;
    resultEl.innerHTML = `Short link: <a href="${shortLink}" target="_blank">${shortLink}</a>`;
  } catch (err) {
    errorEl.textContent = err.message;
  } finally {
    loading.style.display = "none";
    btn.disabled = false;
  }
});