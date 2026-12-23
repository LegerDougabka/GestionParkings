require("dotenv").config();
const path = require("path");
const express = require("express");
const { randomUUID } = require("crypto");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const CAPACITY = 20;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Lire tous les véhicules
app.get("/api/vehicles", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM vehicles ORDER BY place"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur base de données" });
  }
});

// Enregistrer un véhicule
app.post("/api/vehicles", async (req, res) => {
  const plate = String(req.body?.plate || "").trim().toUpperCase();
  const driver = String(req.body?.driver || "").trim() || null;

  if (!plate) {
    return res.status(400).json({ error: "Immatriculation obligatoire" });
  }
  if (plate.length > 20 || (driver && driver.length > 100)) {
    return res.status(400).json({ error: "Texte trop long" });
  }

  try {
    for (let attempt = 0; attempt <= CAPACITY; attempt++) {
      const [rows] = await pool.query("SELECT plate, place FROM vehicles");

      if (rows.some(v => v.plate === plate)) {
        return res.status(409).json({ error: "Véhicule déjà enregistré" });
      }

      const occupied = rows.map(v => v.place);
      let place = 1;
      while (place <= CAPACITY && occupied.includes(place)) {
        place++;
      }
      if (place > CAPACITY) {
        return res.status(409).json({ error: "Parking complet" });
      }

      const id = randomUUID();
      try {
        await pool.query(
          "INSERT INTO vehicles (id, plate, driver, place) VALUES (?, ?, ?, ?)",
          [id, plate, driver, place]
        );
      } catch (err) {
        if (err.code === "ER_DUP_ENTRY") continue;
        throw err;
      }
      return res.status(201).json({ id, plate, driver, place });
    }
    res.status(409).json({ error: "Réessayez dans un instant" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Impossible d'enregistrer le véhicule" });
  }
});

// Enregistrer le départ
app.delete("/api/vehicles/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM vehicles WHERE id = ?",
      [req.params.id]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ error: "Véhicule introuvable" });
    }
    res.json({ message: "Sortie enregistrée" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la sortie" });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur parking démarré sur http://localhost:${PORT}`);
});