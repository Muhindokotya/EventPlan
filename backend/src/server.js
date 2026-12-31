
const express = require("express");
const cors = require("cors");
const { pool } = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const apiRoutes = require("./routes/configuration.routes");
const servicesRoutes = require("./routes/services.routes");
const providerRoutes = require("./routes/provider.routes");
const taxonomyRoutes = require("./routes/taxonomy.routes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/configurations", apiRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api", taxonomyRoutes);

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error("Erreur non gérée :", err);
  res.status(500).json({ error: "Erreur interne du serveur." });
});

// Diagnostic de la connexion PostgreSQL
pool.query(`
  SELECT
    current_database() AS database,
    current_user AS user,
    current_schema() AS schema,
    current_setting('search_path') AS search_path,
    inet_server_addr() AS server,
    to_regclass('public.services') AS public_services,
    to_regclass('services') AS services
`).then(({ rows }) => {
  console.log("DIAGNOSTIC POSTGRESQL :", rows[0]);

  app.listen(PORT, () => {
    console.log(`EventPlan API démarrée sur le port ${PORT}`);
  });
}).catch((err) => {
  console.error("Impossible de se connecter à PostgreSQL :", err.message);
  process.exit(1);
});
