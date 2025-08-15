const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "testdb",
});
connection.connect((err) => {
  if (err) {
    console.log("Connection failed:");
  } else {
    console.log("Connected to MySQL database");
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS friends (
        id INT AUTO_INCREMENT PRIMARY KEY,
        fist_name VARCHAR(50),
        last_name VARCHAR(50),
        is_emp VARCHAR(20)
      )
    `;
    connection.query(createTableSQL, (err) => {
      if (err) {
        console.error("Creation Failed");
      } else {
        console.log("Creation Success");
      }
    });
  }
});
app.post("/users", (req, res) => {
  const { fname, lname, isEmp } = req.body;
  const sql =
    "INSERT INTO friends(fist_name, last_name, is_emp) VALUES (?, ?, ?)";
  connection.query(sql, [fname, lname, isEmp], (err) => {
    if (err) {
      console.error("Insert error:", err);
      res.status(500).send("Failed to insert user");
    } else {
      res.send("User inserted successfully");
    }
  });
});
app.get("/users", (req, res) => {
  connection.query("SELECT * FROM friends", (err, result) => {
    if (err) {
      res.status(500).json({ error: "Error fetching users" });
    } else {
      res.json(result);
    }
  });
});
app.delete("/users/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM friends WHERE id=?";
  connection.query(sql, [id], (err) => {
    if (err) {
      console.log(err);
      res.status(500).send("Failed to delete user");
    } else {
      res.send("User deleted successfully");
    }
  });
});
app.put("/users/:id", (req, res) => {
  const { id } = req.params;
  const { fname, lname, isEmp } = req.body;
  let fields = [];
  let values = [];
  if (fname) {
    fields.push("fist_name = ?");
    values.push(fname);
  }
  if (lname) {
    fields.push("last_name = ?");
    values.push(lname);
  }
  if (isEmp !== undefined) {
    fields.push("is_emp = ?");
    values.push(isEmp);
  }
  if (fields.length === 0) {
    return res.status(400).send("No fields to update");
  }
  values.push(id);
  const sql = `UPDATE friends SET ${fields.join(", ")} WHERE id = ?`;
  connection.query(sql, values, (err) => {
    if (err) {
      console.error("Update error:", err);
      res.status(500).send("Update failed");
    } else {
      res.send("User updated successfully");
    }
  });
});

app.listen(2500, () => {
  console.log("Server is running at 2500");
});
