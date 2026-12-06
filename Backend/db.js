const mysql = require("mysql2");

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: {
        minVersion: "TLSv1.2"
    }
});

db.getConnection((err, connection) => {
    if (err) {
        console.log("❌ Database Connection Failed:", err.message);
    } else {
        console.log("✅ TiDB Database Connected Successfully!");
        connection.release();
    }
});
