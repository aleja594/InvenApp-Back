// backend/routes/productos.js

import { Router } from "express";
import pool from "../db.js";

const router = Router();

/* =========================
   GET - OBTENER PRODUCTOS
========================= */

router.get("/", async (req, res) => {

  try {

    const [rows] = await pool.query(
      "SELECT * FROM productos ORDER BY id DESC"
    );

    res.json(rows);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }
});

/* =========================
   POST - CREAR PRODUCTO
========================= */

router.post("/", async (req, res) => {

  const {
    nombre,
    descripcion,
    precio,
    stock,
    categoria
  } = req.body;

  try {

    // VALIDACIONES
    if (
      !nombre ||
      !precio ||
      stock === undefined ||
      !categoria
    ) {

      return res.status(400).json({
        message: "Todos los campos obligatorios"
      });

    }

    const [result] = await pool.query(

      `
      INSERT INTO productos
      (nombre, descripcion, precio, stock, categoria)
      VALUES (?, ?, ?, ?, ?)
      `,

      [
        nombre,
        descripcion,
        precio,
        stock,
        categoria
      ]
    );

    res.status(201).json({

      id: result.insertId,

      message: "Producto creado correctamente"

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error al guardar producto"
    });

  }
});

/* =========================
   PUT - ACTUALIZAR PRODUCTO
========================= */

router.put("/:id", async (req, res) => {

  const { id } = req.params;

  const {
    nombre,
    descripcion,
    precio,
    stock,
    categoria
  } = req.body;

  try {

    const [result] = await pool.query(

      `
      UPDATE productos
      SET
        nombre = ?,
        descripcion = ?,
        precio = ?,
        stock = ?,
        categoria = ?
      WHERE id = ?
      `,

      [
        nombre,
        descripcion,
        precio,
        stock,
        categoria,
        id
      ]
    );

    if (result.affectedRows === 0) {

      return res.status(404).json({
        message: "Producto no encontrado"
      });

    }

    res.json({
      message: "Producto actualizado correctamente"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error al actualizar producto"
    });

  }
});

/* =========================
   DELETE - ELIMINAR
========================= */

router.delete("/:id", async (req, res) => {

  const { id } = req.params;

  try {

    const [result] = await pool.query(
      "DELETE FROM productos WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {

      return res.status(404).json({
        message: "Producto no encontrado"
      });

    }

    res.json({
      message: "Producto eliminado correctamente"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error al eliminar producto"
    });

  }
});

export default router;