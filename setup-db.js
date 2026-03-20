const { Client } = require("pg");
require("dotenv").config({ path: "./src/.env" });

const setup = async () => {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: "postgres",
  });

  try {
    await client.connect();
    console.log("Connected to postgres to verify DB existence.");

    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [process.env.DB_NAME]);
    if (res.rows.length === 0) {
      await client.query(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log(`Database ${process.env.DB_NAME} created.`);
    }
    await client.end();

    const dbClient = new Client({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    await dbClient.connect();
    
    // Create base tables for shell system
    const schema = `
      CREATE TABLE IF NOT EXISTS document_types (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS document_requests (
        id SERIAL PRIMARY KEY,
        parent_id INT,
        student_id INT,
        document_type_id INT,
        message TEXT,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT NOW()
      );

      -- Generic placeholders to ensure script re-runnability
      INSERT INTO document_types (name)
      SELECT name FROM (
        VALUES 
          ('Absence Justification'),
          ('Enrollment Letter'),
          ('Transcript'),
          ('General School Letter')
      ) as t(name)
      WHERE NOT EXISTS (SELECT 1 FROM document_types WHERE name = t.name)
      LIMIT 4;
    `;

    await dbClient.query(schema);
    console.log("Schema and base data seeded successfully.");
    await dbClient.end();
  } catch (err) {
    console.error("Database setup failed:", err.message);
    process.exit(1);
  }
};

setup();
