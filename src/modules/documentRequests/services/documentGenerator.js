const fs = require('fs');
const path = require('path');

exports.generateHtml = (requestData, studentName) => {
    const templatePath = path.join(__dirname, '../templates/genericDocument.html');
    let template = fs.readFileSync(templatePath, 'utf-8');

    // Replace variables in the template
    template = template.replace('{{student_name}}', studentName);
    template = template.replace('{{document_type}}', requestData.document_type || 'Unknown');
    template = template.replace('{{message}}', requestData.message || '');
    template = template.replace('{{date}}', new Date().toLocaleDateString());

    return template;
};
