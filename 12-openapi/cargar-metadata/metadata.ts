/* eslint-disable */
export default async () => {
    const t = {
        ["./producto.dto.js"]: await import("./producto.dto.js")
    };
    return { "@nestjs/swagger": { "models": [[import("./producto.dto.js"), { "CrearProductoDto": { nombre: { required: true, type: () => String, description: "Nombre visible del producto" }, precio: { required: true, type: () => Number }, etiquetas: { required: false, type: () => [String] } } }]], "controllers": [[import("./productos.controller.js"), { "ProductosController": { "crear": { type: t["./producto.dto.js"].CrearProductoDto }, "listar": { type: [t["./producto.dto.js"].CrearProductoDto] } } }]] } };
};