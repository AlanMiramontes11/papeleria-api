const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const path = require("path");

const sequelize = require("./config/db");
require("./models");

const productoRoutes = require("./routes/producto.routes");

const { PORT } = require("./config/env");
const { notFound } = require("./middlewares/notFound");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));


// FRONT-END (HTML, CSS y JS)

// Aquí se sirve la carpeta public
app.use(express.static(path.join(__dirname, "../public")));

// Ruta principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});


// API

// Aquí se consume la API de productos
app.use("/api/productos", productoRoutes);


// Middlewares de errores

app.use(notFound);
app.use(errorHandler);


// Inicio del servidor

async function start() {
  try {
    await sequelize.authenticate();
    console.log("DB conectada");

    await sequelize.sync({ alter: true });

    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`);
      console.log(`Front-End en http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error(err);
  }
}

start();