const express = require("express");
const morgan = require("morgan");
const cors = require("cors");

const sequelize = require("./config/db");
require("./models");

const productoRoutes = require("./routes/producto.routes");

const { PORT } = require("./config/env");
const { notFound } = require("./middlewares/notFound");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({ message: "API Papelería OK" });
});

app.use("/api/productos", productoRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await sequelize.authenticate();
    console.log("DB conectada");

    await sequelize.sync({ alter: true });

    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(err);
  }
}

start();