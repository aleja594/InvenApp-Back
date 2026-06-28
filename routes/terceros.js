// backend/routes/terceros.js

import { Router } from "express";
import pool from "../db.js";

const router = Router();

/* =========================
   GET
========================= */
router.get("/", async (req, res) => {

  try {

    const [rows] = await pool.query(
      "SELECT * FROM terceros ORDER BY id DESC"
    );

    res.json(rows);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error al obtener terceros"
    });
  }
});

/* =========================
   POST
========================= */
router.post("/", async (req, res) => {

  const {
    tipo_documento,
    numero_documento,
    nombre,
    telefono,
    email,
    direccion,
    tipo
  } = req.body;

  try {

    // Validaciones
    if (
      !tipo_documento ||
      !numero_documento ||
      !nombre ||
      !telefono ||
      !email ||
      !direccion ||
      !tipo
    ) {
      return res.status(400).json({
        message: "Todos los campos son obligatorios"
      });
    }

    // Validar tipo
    if (!["cliente", "proveedor"].includes(tipo)) {
      return res.status(400).json({
        message: "Tipo inválido"
      });
    }

    // Insertar
    const [result] = await pool.query(
      `INSERT INTO terceros
      (
        tipo_documento,
        numero_documento,
        nombre,
        telefono,
        email,
        direccion,
        tipo
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        tipo_documento,
        numero_documento,
        nombre,
        telefono,
        email,
        direccion,
        tipo
      ]
    );

    res.status(201).json({
      id: result.insertId,
      message: "Tercero registrado correctamente"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error al guardar tercero"
    });
  }
});

/* =========================
   PUT - ACTUALIZAR
========================= */

router.put("/:id", async (req, res) => {

  const {
    tipo_documento,
    numero_documento,
    nombre,
    telefono,
    email,
    direccion,
    tipo
  } = req.body;

  try {

    const [result] = await pool.query(
      `
      UPDATE terceros
      SET
        tipo_documento = ?,
        numero_documento = ?,
        nombre = ?,
        telefono = ?,
        email = ?,
        direccion = ?,
        tipo = ?
      WHERE id = ?
      `,
      [
        tipo_documento,
        numero_documento,
        nombre,
        telefono,
        email,
        direccion,
        tipo,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {

      return res.status(404).json({
        message: "Tercero no encontrado"
      });

    }

    res.json({
      message: "Tercero actualizado correctamente"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error al actualizar"
    });

  }
});

/* =========================
   DELETE
========================= */
router.delete("/:id", async (req, res) => {

  try {

    const [result] = await pool.query(
      "DELETE FROM terceros WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Tercero no encontrado"
      });
    }

    res.json({
      message: "Eliminado correctamente"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error al eliminar"
    });
  }
});

export default router;