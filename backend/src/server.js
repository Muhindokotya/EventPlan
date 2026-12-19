const authRoutes = require("./routes/auth.routes");
const apiRoutes = require("./routes/configuration.routes");

app.use("/api/auth", authRoutes);
app.use("/api", apiRoutes);