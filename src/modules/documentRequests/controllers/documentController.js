const queries = require("../models/documentQueries");
const documentGenerator = require("../services/documentGenerator");

exports.requestDocument = async (req, res) => {
    const { student_id, document_type_id, message } = req.body;
    
    // Mocking parent_id=1 for the shell architecture
    const parent_id = 1; 

    try {
        await queries.createRequest(parent_id, student_id, document_type_id, message);
        res.status(201).json({ message: "Document request created successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to create request" });
    }
};

exports.getMyRequests = async (req, res) => {
    const parent_id = 1; // Mock parent
    try {
        const requests = await queries.getRequestsByParent(parent_id);
        res.json(requests);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch requests" });
    }
};

exports.getAllRequests = async (req, res) => {
    try {
        const requests = await queries.getAllRequests();
        res.json(requests);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch all requests" });
    }
};

exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        const updatedRequest = await queries.updateStatus(id, status);
        if (!updatedRequest) return res.status(404).json({ error: "Request not found" });

        // Document Generation trigger placeholder
        let generatedHtml = null;
        if (status === 'processing' || status === 'ready') {
            const requestData = await queries.getRequestById(id);
            // Mock student name since that requirement was excluded from this shell phase
            const studentName = `Student #${requestData.student_id}`;
            generatedHtml = documentGenerator.generateHtml(requestData, studentName);
        }

        res.json({ message: `Status updated to ${status}`, html_content: generatedHtml });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update status" });
    }
};
