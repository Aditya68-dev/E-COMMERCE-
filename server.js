const express = require("express");
const fs = require("fs");
const bcrypt = require("bcryptjs");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public")); // semua HTML, CSS, JS di public/

/* ================= REGISTER ================= */
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) return res.send("Isi semua field!");

  let users = fs.existsSync("users.json") ? JSON.parse(fs.readFileSync("users.json")) : [];

  if (users.find(u => u.username === username)) return res.send("Username sudah ada!");

  const hash = await bcrypt.hash(password, 10);
  users.push({ username, password: hash });

  fs.writeFileSync("users.json", JSON.stringify(users, null, 2));

  res.send("success"); // client JS yang handle redirect
});

/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!fs.existsSync("users.json")) return res.send("User tidak ada");

  const users = JSON.parse(fs.readFileSync("users.json"));
  const user = users.find(u => u.username === username);

  if (!user) return res.send("User tidak ditemukan");

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.send("Password salah");

  res.send("success"); // client JS redirect ke payment.html
});

/* ================= PAYMENT ================= */
app.post("/payment", (req, res) => {
  const { username, amount } = req.body;

  if (!username || !amount) return res.send({ success: false, message: "Data pembayaran tidak lengkap!" });

  let payments = fs.existsSync("payments.json") ? JSON.parse(fs.readFileSync("payments.json")) : [];

  payments.push({
    username,
    amount,
    date: new Date().toLocaleString()
  });

  fs.writeFileSync("payments.json", JSON.stringify(payments, null, 2));

  res.send({ success: true, message: "Payment berhasil 🔥" });
});

/* ================= START SERVER ================= */
app.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
});