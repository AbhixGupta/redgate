import { formatIST } from '../utils/timezone.util.js';

interface SessionExportData {
  id: number;
  userId: number;
  userName?: string;
  userTeam?: string;
  caseNumber: string;
  accountName: string;
  severity: string;
  priority: string;
  startTime: Date;
  endTime: Date | null;
  duration: number | null;
  callSummary: string | null;
  managerComment: string | null;
  status: string;
}

export class ExportService {
  /**
   * Generate CSV from sessions data
   */
  async generateCSV(sessions: SessionExportData[], isManager: boolean): Promise<string> {
    // CSV Headers
    const headers = isManager
      ? ['ID', 'User', 'Team', 'Case Number', 'Account', 'Severity', 'Priority', 'Start Time', 'End Time', 'Duration (min)', 'Status', 'Call Summary', 'Manager Comment']
      : ['ID', 'Case Number', 'Account', 'Severity', 'Priority', 'Start Time', 'End Time', 'Duration (min)', 'Status', 'Call Summary'];

    // Build CSV content
    let csv = headers.join(',') + '\n';

    sessions.forEach(session => {
      const row = isManager
        ? [
            session.id,
            `"${session.userName || 'N/A'}"`,
            `"${session.userTeam || 'N/A'}"`,
            `"${session.caseNumber}"`,
            `"${session.accountName}"`,
            session.severity,
            session.priority,
            formatIST(session.startTime),
            session.endTime ? formatIST(session.endTime) : 'Active',
            session.duration || 0,
            session.status,
            `"${(session.callSummary || '').replace(/"/g, '""')}"`,
            `"${(session.managerComment || '').replace(/"/g, '""')}"`,
          ]
        : [
            session.id,
            `"${session.caseNumber}"`,
            `"${session.accountName}"`,
            session.severity,
            session.priority,
            formatIST(session.startTime),
            session.endTime ? formatIST(session.endTime) : 'Active',
            session.duration || 0,
            session.status,
            `"${(session.callSummary || '').replace(/"/g, '""')}"`,
          ];

      csv += row.join(',') + '\n';
    });

    return csv;
  }

  /**
   * Generate Excel file from sessions data
   * Note: Requires 'exceljs' package to be installed
   */
  async generateExcel(sessions: SessionExportData[], isManager: boolean): Promise<Buffer> {
    try {
      // Dynamic import to avoid errors if package not installed
      const ExcelJS = await import('exceljs');
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Sessions');

      // Define columns
      worksheet.columns = isManager
        ? [
            { header: 'ID', key: 'id', width: 8 },
            { header: 'User', key: 'userName', width: 20 },
            { header: 'Team', key: 'userTeam', width: 15 },
            { header: 'Case Number', key: 'caseNumber', width: 15 },
            { header: 'Account', key: 'accountName', width: 25 },
            { header: 'Severity', key: 'severity', width: 12 },
            { header: 'Priority', key: 'priority', width: 12 },
            { header: 'Start Time', key: 'startTime', width: 20 },
            { header: 'End Time', key: 'endTime', width: 20 },
            { header: 'Duration (min)', key: 'duration', width: 15 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Call Summary', key: 'callSummary', width: 40 },
            { header: 'Manager Comment', key: 'managerComment', width: 40 },
          ]
        : [
            { header: 'ID', key: 'id', width: 8 },
            { header: 'Case Number', key: 'caseNumber', width: 15 },
            { header: 'Account', key: 'accountName', width: 25 },
            { header: 'Severity', key: 'severity', width: 12 },
            { header: 'Priority', key: 'priority', width: 12 },
            { header: 'Start Time', key: 'startTime', width: 20 },
            { header: 'End Time', key: 'endTime', width: 20 },
            { header: 'Duration (min)', key: 'duration', width: 15 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Call Summary', key: 'callSummary', width: 40 },
          ];

      // Style header row
      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF366092' },
      };

      // Add data rows
      sessions.forEach(session => {
        const row = worksheet.addRow({
          id: session.id,
          userName: session.userName || 'N/A',
          userTeam: session.userTeam || 'N/A',
          caseNumber: session.caseNumber,
          accountName: session.accountName,
          severity: session.severity,
          priority: session.priority,
          startTime: formatIST(session.startTime),
          endTime: session.endTime ? formatIST(session.endTime) : 'Active',
          duration: session.duration || 0,
          status: session.status,
          callSummary: session.callSummary || '',
          managerComment: session.managerComment || '',
        });

        // Highlight escalated sessions
        if (session.priority === 'escalated') {
          row.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFEBEE' },
          };
        }
      });

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();
      return Buffer.from(buffer);
    } catch (error: any) {
      if (error.code === 'ERR_MODULE_NOT_FOUND') {
        throw new Error('ExcelJS package not installed. Run: npm install exceljs');
      }
      throw error;
    }
  }

  /**
   * Generate PDF report from analytics data
   * Note: Requires 'pdfkit' package to be installed
   */
  async generatePDF(
    analytics: any,
    isManager: boolean,
    userName?: string
  ): Promise<Buffer> {
    try {
      // Dynamic import to avoid errors if package not installed
      const PDFDocument = (await import('pdfkit')).default;

      return new Promise((resolve, reject) => {
        const doc = new PDFDocument();
        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Title
        doc.fontSize(20).text('RedGate Session Tracker Report', { align: 'center' });
        doc.moveDown();

        if (!isManager && userName) {
          doc.fontSize(14).text(`User: ${userName}`, { align: 'center' });
          doc.moveDown();
        }

        doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
        doc.moveDown(2);

        if (isManager) {
          // Manager Report
          doc.fontSize(16).text('Team Analytics (Last 7 Days)', { underline: true });
          doc.moveDown();

          doc.fontSize(12).text(`Active Sessions: ${analytics.activeSessions}`);
          doc.text(`Escalated Cases: ${analytics.escalatedCount}`);
          doc.moveDown();

          if (analytics.teamStats && analytics.teamStats.length > 0) {
            doc.fontSize(14).text('Team Performance', { underline: true });
            doc.moveDown(0.5);

            analytics.teamStats.forEach((team: any) => {
              doc.fontSize(10)
                .text(`Team: ${team.team || 'No Team'}`)
                .text(`  Sessions: ${team.sessionCount}`)
                .text(`  Total Time: ${team.totalMinutes} minutes`)
                .text(`  Avg Duration: ${team.averageDuration} minutes`);
              doc.moveDown(0.5);
            });
          }

          doc.moveDown();

          if (analytics.topPerformers && analytics.topPerformers.length > 0) {
            doc.fontSize(14).text('Top Performers', { underline: true });
            doc.moveDown(0.5);

            analytics.topPerformers.slice(0, 10).forEach((performer: any, index: number) => {
              doc.fontSize(10)
                .text(`${index + 1}. ${performer.name} (${performer.team || 'No Team'})`)
                .text(`   Sessions: ${performer.sessionCount}, Time: ${performer.totalMinutes} min`);
              doc.moveDown(0.3);
            });
          }
        } else {
          // User Report
          doc.fontSize(16).text('Personal Analytics', { underline: true });
          doc.moveDown();

          doc.fontSize(12).text(`Today: ${analytics.today.sessionCount} sessions, ${analytics.today.totalMinutes} minutes`);
          doc.text(`This Week: ${analytics.week.sessionCount} sessions, ${analytics.week.totalMinutes} minutes`);
          doc.text(`This Month: ${analytics.month.sessionCount} sessions, ${analytics.month.totalMinutes} minutes`);
          doc.text(`Average Duration: ${analytics.averageDuration} minutes`);
          doc.moveDown();

          if (analytics.topAccounts && analytics.topAccounts.length > 0) {
            doc.fontSize(14).text('Top Accounts', { underline: true });
            doc.moveDown(0.5);

            analytics.topAccounts.forEach((account: any, index: number) => {
              doc.fontSize(10)
                .text(`${index + 1}. ${account.accountName}`)
                .text(`   Sessions: ${account.sessionCount}, Time: ${account.totalMinutes} min`);
              doc.moveDown(0.3);
            });
          }
        }

        doc.end();
      });
    } catch (error: any) {
      if (error.code === 'ERR_MODULE_NOT_FOUND') {
        throw new Error('PDFKit package not installed. Run: npm install pdfkit');
      }
      throw error;
    }
  }

  /**
   * Get filename for export
   */
  getFilename(type: 'csv' | 'excel' | 'pdf', prefix = 'sessions'): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const extension = type === 'csv' ? 'csv' : type === 'excel' ? 'xlsx' : 'pdf';
    return `${prefix}_export_${timestamp}.${extension}`;
  }
}

export const exportService = new ExportService();
