// backend/routes/auth.js
import { Router } from "express";
import pool from "../db.js";
import bcrypt from "bcryptjs";

console.log("🔥 AUTH ROUTES CARGADAS 🔥");

const router = Router();

/* =========================
   REGISTRO DE USUARIO
========================= */
router.post("/register", async (req, res) => {
  const { nombre, correo, contrasena, rol } = req.body;

  try {
    // 1. Validar campos
    if (!nombre || !correo || !contrasena) {
      return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }

    // 2. Verificar si el correo ya existe
    const [userExists] = await pool.query(
      "SELECT * FROM usuarios WHERE correo = ?",
      [correo]
    );

    if (userExists.length > 0) {
      return res.status(400).json({ message: "El correo ya está registrado" });
    }

    // 3. Encriptar contraseña
    const hashedPassword = await bcrypt.hash(contrasena, 10);

    // 4. Insertar usuario
    await pool.query(
      "INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)",
      [nombre, correo, hashedPassword, rol || "empleado"]
    );

    res.status(201).json({ message: "Usuario registrado correctamente" });

  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

/* =========================
   LOGIN
========================= */
router.post("/login", async (req, res) => {
  const { correo, contrasena } = req.body;

  try {
    // 1. Buscar usuario
    const [users] = await pool.query(
      "SELECT * FROM usuarios WHERE correo = ?",
      [correo]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const usuario = users[0];

    // 2. Comparar contraseña
    const passwordEsCorrecta = await bcrypt.compare(
      contrasena,
      usuario.contrasena
    );

    if (!passwordEsCorrecta) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    // 3. Respuesta exitosa
    res.json({
      message: "Login exitoso",
      user: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
});

export default router;

