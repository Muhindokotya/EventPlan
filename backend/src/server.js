const express = require("express");
const cors = require("cors");
const { pool } = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const apiRoutes = require("./routes/configuration.routes");
const servicesRoutes = require("./routes/services.routes");
const providerRoutes = require("./routes/provider.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares globaux
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/configurations", apiRoutes);
app.use("/api/providers", providerRoutes);

// Gestionnaire d'erreurs global
app.use((err, req, res, next) => {
  console.error("Erreur non gérée :", err);
  res.status(500).json({ error: "Erreur interne du serveur." });
});

// Démarrage après vérification de la connexion PostgreSQL
pool
  .query("SELECT 1")
  .then(() => {
    app.listen(PORT, () => {
      console.log(`EventPlan API démarrée sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Impossible de se connecter à PostgreSQL :", err.message);
    process.exit(1);
  });