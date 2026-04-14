const express = require("express");
const fs = require("fs");
const app = express();

app.use(express.json());

const filePath = "./users.json";

// helper functions
const readUsers = () => {
  return JSON.parse(fs.readFileSync(filePath));
};

const writeUsers = (data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};


// 1. ADD USER (POST /user)
app.post("/user", (req, res) => {
  const users = readUsers();
  const { name, age, email } = req.body;

  const exists = users.find((u) => u.email === email);
  if (exists) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const newUser = {
    id: Date.now().toString(),
    name,
    age,
    email,
  };

  users.push(newUser);
  writeUsers(users);

  res.json({ message: "User added", user: newUser });
});

// 2. UPDATE USER (PATCH /user/:id)
app.patch("/user/:id", (req, res) => {
  const users = readUsers();
  const { id } = req.params;

  const user = users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const { name, age, email } = req.body;

  if (email) {
    const emailExists = users.find((u) => u.email === email && u.id !== id);
    if (emailExists) {
      return res.status(400).json({ message: "Email already exists" });
    }
  }

  if (name) user.name = name;
  if (age) user.age = age;
  if (email) user.email = email;

  writeUsers(users);

  res.json({ message: "User updated", user });
});

// 3. DELETE USER (DELETE /user/:id)
app.delete("/user/:id", (req, res) => {
  const users = readUsers();
  const { id } = req.params;

  const filtered = users.filter((u) => u.id !== id);

  if (filtered.length === users.length) {
    return res.status(404).json({ message: "User not found" });
  }

  writeUsers(filtered);

  res.json({ message: "User deleted" });
});

// 4. GET USER BY NAME (GET /user/getByName?name=xxx)
app.get("/user/getByName", (req, res) => {
  const users = readUsers();
  const { name } = req.query;

  const user = users.find((u) => u.name === name);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});

// 5. GET ALL USERS (GET /user)
app.get("/user", (req, res) => {
  const users = readUsers();
  res.json(users);
});

// 6. FILTER BY AGE (GET /user/filter?minAge=20)
app.get("/user/filter", (req, res) => {
  const users = readUsers();
  const { minAge } = req.query;

  const filtered = users.filter((u) => u.age >= Number(minAge));

  res.json(filtered);
});
// 7. GET USER BY ID (GET /user/:id)
app.get("/user/:id", (req, res) => {
  const users = readUsers();
  const { id } = req.params;

  const user = users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});


app.listen(3000, () => {
  console.log("Server running on port 3000");
});