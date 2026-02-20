const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generate PDF report for a case
 * @param {Object} caseData - Case data with all related information
 * @param {String} outputPath - Path to save the PDF
 * @returns {Promise} Path to generated PDF
 */
const generateCaseReport = (caseData, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const writeStream = fs.createWriteStream(outputPath);

      doc.pipe(writeStream);

      // Header
      doc.fontSize(20).text('Cyber Incident Case Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
      doc.moveDown(2);

      // Case Information
      doc.fontSize(16).text('Case Information', { underline: true });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Case Number: ${caseData.caseNumber}`);
      doc.text(`Title: ${caseData.title}`);
      doc.text(`Status: ${caseData.status.toUpperCase()}`);
      doc.text(`Severity: ${caseData.severity.toUpperCase()}`);
      doc.text(`Incident Type: ${caseData.incidentType.replace(/_/g, ' ').toUpperCase()}`);
      doc.text(`Location: ${caseData.location || 'N/A'}`);
      doc.moveDown();

      // Dates
      doc.fontSize(14).text('Timeline', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12);
      doc.text(`Incident Date: ${new Date(caseData.incidentDate).toLocaleString()}`);
      doc.text(`Reported Date: ${new Date(caseData.reportedDate).toLocaleString()}`);
      if (caseData.resolvedDate) {
        doc.text(`Resolved Date: ${new Date(caseData.resolvedDate).toLocaleString()}`);
      }
      if (caseData.closedDate) {
        doc.text(`Closed Date: ${new Date(caseData.closedDate).toLocaleString()}`);
      }
      doc.moveDown();

      // Reporter Information
      if (caseData.reporter) {
        doc.fontSize(14).text('Reporter', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(12);
        doc.text(`Name: ${caseData.reporter.fullName}`);
        doc.text(`Email: ${caseData.reporter.email}`);
        doc.text(`Department: ${caseData.reporter.department || 'N/A'}`);
        doc.moveDown();
      }

      // Assigned Investigator
      if (caseData.assignee) {
        doc.fontSize(14).text('Assigned Investigator', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(12);
        doc.text(`Name: ${caseData.assignee.fullName}`);
        doc.text(`Email: ${caseData.assignee.email}`);
        doc.moveDown();
      }

      // Description
      doc.fontSize(14).text('Description', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11);
      doc.text(caseData.description, { align: 'justify' });
      doc.moveDown();

      // Affected Systems
      if (caseData.affectedSystems) {
        doc.fontSize(14).text('Affected Systems', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11);
        doc.text(caseData.affectedSystems, { align: 'justify' });
        doc.moveDown();
      }

      // Resolution Summary
      if (caseData.resolutionSummary) {
        doc.addPage();
        doc.fontSize(14).text('Resolution Summary', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11);
        doc.text(caseData.resolutionSummary, { align: 'justify' });
        doc.moveDown();
      }

      // Evidence
      if (caseData.evidence && caseData.evidence.length > 0) {
        doc.addPage();
        doc.fontSize(14).text('Evidence Attached', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11);
        caseData.evidence.forEach((evidence, index) => {
          doc.text(`${index + 1}. ${evidence.originalName} (${evidence.fileType})`);
          if (evidence.description) {
            doc.fontSize(10).text(`   Description: ${evidence.description}`);
          }
          doc.fontSize(11);
        });
      }

      // Status History
      if (caseData.statusHistory && caseData.statusHistory.length > 0) {
        doc.addPage();
        doc.fontSize(14).text('Status History', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11);
        caseData.statusHistory.forEach((history) => {
          const statusChange = history.previousStatus 
            ? `${history.previousStatus} → ${history.newStatus}`
            : `${history.newStatus}`;
          doc.text(`${new Date(history.createdAt).toLocaleString()}: ${statusChange}`);
          if (history.changedBy) {
            doc.fontSize(10).text(`   Changed by: ${history.changedBy.fullName}`);
          }
          if (history.reason) {
            doc.fontSize(10).text(`   Reason: ${history.reason}`);
          }
          doc.fontSize(11);
          doc.moveDown(0.5);
        });
      }

      // Footer
      const pages = doc.bufferedPageRange();
      for (let i = 0; i < pages.count; i++) {
        doc.switchToPage(i);
        doc.fontSize(10);
        doc.text(
          `Page ${i + 1} of ${pages.count}`,
          0,
          doc.page.height - 50,
          { align: 'center' }
        );
      }

      doc.end();

      writeStream.on('finish', () => {
        resolve(outputPath);
      });

      writeStream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateCaseReport };
