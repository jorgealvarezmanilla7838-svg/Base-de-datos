const express = require('express');
const pool = require('./db');
const path = require('path');

const app = express(); 

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


app.get('/afore-totales', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT a.nombre, SUM(h.cantidad) AS total
            FROM historico_trabajadores h
            JOIN afore a ON h.id_afore = a.id_afore
            GROUP BY a.nombre
            ORDER BY total DESC;
        `);

        res.json(result.rows);

    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});



app.get('/buscar', async (req, res) => {
    try {
        const { nombre, anio, mes } = req.query;

        let query = `
            SELECT 
                a.nombre,
                SUM(h.cantidad) AS total,
                f.anio,
                f.mes
            FROM historico_trabajadores h
            JOIN afore a ON h.id_afore = a.id_afore
            JOIN fecha f ON h.id_fecha = f.id_fecha
            WHERE 1=1
        `;

        let params = [];
        let i = 1;

        if (nombre) {
            query += ` AND LOWER(a.nombre) LIKE LOWER($${i})`;
            params.push(`%${nombre}%`);
            i++;
        }

        if (anio) {
            query += ` AND f.anio = $${i}`;
            params.push(anio);
            i++;
        }

        if (mes) {
            query += ` AND f.mes = $${i}`;
            params.push(mes);
            i++;
        }

        query += `
            GROUP BY a.nombre, f.anio, f.mes
            ORDER BY f.anio, f.mes;
        `;

        const result = await pool.query(query, params);

        res.json(result.rows);

    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});



app.listen(3000, () => {
    console.log('Servidor en http://localhost:3000');
});