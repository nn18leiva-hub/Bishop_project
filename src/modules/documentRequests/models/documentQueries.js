const pool = require("../../../config/db");

exports.createRequest = async (parentId, studentId, documentTypeId, message) => {
  const result = await pool.query(
    "INSERT INTO document_requests (parent_id, student_id, document_type_id, message) VALUES ($1, $2, $3, $4) RETURNING *",
    [parentId, studentId, documentTypeId, message]
  );
  return result.rows[0];
};

exports.getRequestsByParent = async (parentId) => {
  const result = await pool.query(
    `SELECT r.id as request_id, t.name as document_type, r.status, r.created_at as date_created 
     FROM document_requests r
     JOIN document_types t ON r.document_type_id = t.id
     WHERE r.parent_id = $1
     ORDER BY r.created_at DESC`,
    [parentId]
  );
  return result.rows;
};

exports.getAllRequests = async () => {
  const result = await pool.query(
    `SELECT r.id, r.student_id, t.name as document_type, r.status
     FROM document_requests r
     JOIN document_types t ON r.document_type_id = t.id
     ORDER BY r.created_at DESC`
  );
  return result.rows;
};

exports.updateStatus = async (id, status) => {
  const result = await pool.query(
    "UPDATE document_requests SET status = $1 WHERE id = $2 RETURNING *",
    [status, id]
  );
  return result.rows[0];
};

exports.getRequestById = async (id) => {
    const result = await pool.query(
        `SELECT r.*, t.name as document_type 
         FROM document_requests r
         JOIN document_types t ON r.document_type_id = t.id
         WHERE r.id = $1`,
        [id]
    );
    return result.rows[0];
};
