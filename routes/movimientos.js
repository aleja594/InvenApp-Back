// backend/routes/movimientos.js

import { Router } from "express";
import pool from "../db.js";

const router = Router();

/* =========================
   GET - HISTORIAL
========================= */

router.get("/", async (req, res) => {

  try {

    const [rows] = await pool.query(

      `
      SELECT
        m.id,
        m.tipo,
        m.cantidad,
        m.fecha,
        p.nombre AS producto,
        t.nombre AS tercero

      FROM movimientos m

      JOIN productos p
        ON m.producto_id = p.id

      LEFT JOIN terceros t
        ON m.tercero_id = t.id

      ORDER BY m.fecha DESC
      `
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
   POST - REGISTRAR MOVIMIENTO
========================= */

router.post("/", async (req, res) => {

  const {
    producto_id,
    tipo,
    cantidad,
    tercero_id
  } = req.body;

  const cant = Number(cantidad);

  try {

    /* =========================
       VALIDACIONES
    ========================= */

    if (
      !producto_id ||
      !tipo ||
      !cant
    ) {

      return res.status(400).json({
        message: "Todos los campos obligatorios"
      });

    }

    if (
      tipo !== "entrada" &&
      tipo !== "salida"
    ) {

      return res.status(400).json({
        message: "Tipo inválido"
      });

    }

    if (cant <= 0) {

      return res.status(400).json({
        message: "Cantidad inválida"
      });

    }

    /* =========================
       VALIDAR PRODUCTO
    ========================= */

    const [producto] = await pool.query(
      "SELECT * FROM productos WHERE id = ?",
      [producto_id]
    );

    if (producto.length === 0) {

      return res.status(404).json({
        message: "Producto no encontrado"
      });

    }

    /* =========================
       VALIDAR TERCERO
    ========================= */

    if (tercero_id) {

      const [tercero] = await pool.query(
        "SELECT * FROM terceros WHERE id = ?",
        [tercero_id]
      );

      if (tercero.length === 0) {

        return res.status(404).json({
          message: "Tercero no encontrado"
        });

      }
    }

    /* =========================
       VALIDAR STOCK
    ========================= */

    if (tipo === "salida") {

      const stockActual = producto[0].stock;

      if (stockActual < cant) {

        return res.status(400).json({
          message: "Stock insuficiente"
        });

      }
    }

    /* =========================
       INSERTAR MOVIMIENTO
    ========================= */

    await pool.query(

      `
      INSERT INTO movimientos
      (producto_id, tipo, cantidad, tercero_id)
      VALUES (?, ?, ?, ?)
      `,

      [
        producto_id,
        tipo,
        cant,
        tercero_id || null
      ]
    );

    /* =========================
       ACTUALIZAR STOCK
    ========================= */

    const operador =
      tipo === "entrada"
        ? "+"
        : "-";

    await pool.query(

      `
      UPDATE productos
      SET stock = stock ${operador} ?
      WHERE id = ?
      `,

      [
        cant,
        producto_id
      ]
    );

    res.status(201).json({
      message: "Movimiento registrado correctamente"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Error en la transacción"
    });

  }
});

export default router;