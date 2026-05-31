const API_URL = "/api/productos";

async function obtenerProductos() {
  try {
    const respuesta = await fetch(API_URL);
    const productos = await respuesta.json();

    mostrarProductos(productos);
    actualizarTiempoReal(productos);
    procesarIA(productos);

  } catch (error) {
    document.getElementById("estado").textContent = "Error al consumir la API";
    console.error(error);
  }
}

function mostrarProductos(productos) {
  const tabla = document.getElementById("tablaProductos");
  tabla.innerHTML = "";

  productos.forEach(producto => {
    tabla.innerHTML += `
      <tr>
        <td>${producto.id}</td>
        <td>${producto.nombre}</td>
        <td>$${Number(producto.precio).toFixed(2)}</td>
        <td>${producto.stock}</td>
        <td>
          <button onclick="editarProducto(${producto.id}, '${producto.nombre}', ${producto.precio}, ${producto.stock})">
            Editar
          </button>
          <button class="btn-eliminar" onclick="eliminarProducto(${producto.id})">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  });

  document.getElementById("estado").textContent = "Productos cargados correctamente";
}

async function guardarProducto() {
  const id = document.getElementById("productoId").value;
  const nombre = document.getElementById("nombre").value;
  const precio = document.getElementById("precio").value;
  const stock = document.getElementById("stock").value;

  if (!nombre || !precio || !stock) {
    alert("Completa todos los campos");
    return;
  }

  const producto = {
    nombre,
    precio: Number(precio),
    stock: Number(stock)
  };

  if (id) {
    await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(producto)
    });
  } else {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(producto)
    });
  }

  limpiarFormulario();
  obtenerProductos();
}

function editarProducto(id, nombre, precio, stock) {
  document.getElementById("productoId").value = id;
  document.getElementById("nombre").value = nombre;
  document.getElementById("precio").value = precio;
  document.getElementById("stock").value = stock;
}

async function eliminarProducto(id) {
  const confirmar = confirm("¿Seguro que deseas eliminar este producto?");

  if (!confirmar) return;

  await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  obtenerProductos();
}

function limpiarFormulario() {
  document.getElementById("productoId").value = "";
  document.getElementById("nombre").value = "";
  document.getElementById("precio").value = "";
  document.getElementById("stock").value = "";
}

function actualizarTiempoReal(productos) {
  document.getElementById("totalProductos").textContent = productos.length;
  document.getElementById("ultimaActualizacion").textContent =
    new Date().toLocaleTimeString();
}

function procesarIA(productos) {
  const productosCriticos = productos.filter(p => Number(p.stock) <= 5);

  const valorTotal = productos.reduce((total, p) => {
    return total + Number(p.precio) * Number(p.stock);
  }, 0);

  const porcentajeCriticos =
    productos.length > 0
      ? (productosCriticos.length / productos.length) * 100
      : 0;

  let recomendacion = "Inventario estable";

  if (porcentajeCriticos > 0 && porcentajeCriticos <= 40) {
    recomendacion = "Se recomienda monitorear inventario";
  }

  if (porcentajeCriticos > 40) {
    recomendacion = "Se recomienda reabastecer productos con stock bajo";
  }

  document.getElementById("productosCriticos").textContent = productosCriticos.length;
  document.getElementById("valorInventario").textContent = "$" + valorTotal.toFixed(2);
  document.getElementById("recomendacionIA").textContent = recomendacion;
  document.getElementById("barraCriticos").style.width = porcentajeCriticos + "%";
}

obtenerProductos();
setInterval(obtenerProductos, 5000);