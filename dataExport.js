import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx/dist/xlsx.full.min.js';

// Import autoTable plugin
import { autoTable } from 'jspdf-autotable';

// Data Export Utilities
class DataExporter {
  constructor() {
    this.appName = 'Anxiety Monitor';
    this.appVersion = '1.0.0';
  }

  // Export data to PDF
  exportToPDF(healthData, healthHistory, goals, progress, userEmail = '') {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Ensure autoTable function is available
      if (typeof autoTable !== 'function') {
        console.error('jspdf-autotable plugin not loaded');
        return {
          success: false,
          error: 'PDF generation plugin not available'
        };
      }

      // Helper function to get safe Y position
      let lastTableY = 0;
      const getSafeY = (fallbackY) => {
        if (lastTableY > 0) {
          return lastTableY + 15;
        }
        return fallbackY;
      };

      // Header
      doc.setFontSize(24);
      doc.setTextColor(102, 126, 234);
      doc.text(this.appName, pageWidth / 2, 20, { align: 'center' });

      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text('Health Report', pageWidth / 2, 30, { align: 'center' });

      // Date and User Info
      const reportDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text(`Generated: ${reportDate}`, pageWidth / 2, 40, { align: 'center' });

      if (userEmail) {
        doc.text(`User: ${userEmail}`, pageWidth / 2, 45, { align: 'center' });
      }

      // Current Health Status
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text('Current Health Status', 20, 60);

      const healthStatusData = [
        ['Metric', 'Value', 'Status', 'Notes'],
        ['Heart Rate', `${healthData.heartRate} BPM`, this.getHeartRateStatus(healthData.heartRate), this.getHeartRateNote(healthData.heartRate)],
        ['SpO2 Level', `${healthData.spO2}%`, this.getSpO2Status(healthData.spO2), this.getSpO2Note(healthData.spO2)],
        ['GSR Level', `${healthData.gsr} μS`, this.getGSRStatus(healthData.gsr), this.getGSRNote(healthData.gsr)],
        ['Stress Level', healthData.stressLevel, this.getStressStatus(healthData.stressLevel), this.getStressNote(healthData.stressLevel)],
        ['Overall Health Score', `${progress.healthScore}/100`, this.getHealthScoreStatus(progress.healthScore), this.getHealthScoreNote(progress.healthScore)]
      ];

      const healthTable = autoTable(doc, {
        startY: 65,
        head: [['Metric', 'Value', 'Status', 'Notes']],
        body: healthStatusData.slice(1),
        theme: 'grid',
        headStyles: {
          fillColor: [102, 126, 234],
          textColor: 255,
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [240, 240, 250]
        },
        margin: { top: 10, left: 20, right: 20 },
        styles: {
          fontSize: 10,
          cellPadding: 8
        }
      });
      lastTableY = healthTable ? healthTable.finalY : 85;

      // Goals Progress
      const goalsY = getSafeY(100);
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text('Daily Goals Progress', 20, goalsY);

      const goalsData = [
        ['Goal', 'Target', 'Current', 'Progress'],
        ['Breathing Exercises', `${goals.dailyBreathingExercises}/day`, `${progress.breathingExercisesToday}`, `${this.getProgressPercentage(progress.breathingExercisesToday, goals.dailyBreathingExercises)}%`],
        ['Exercise Minutes', `${goals.weeklyExerciseMinutes}/week`, `${progress.exerciseMinutesThisWeek}`, `${this.getProgressPercentage(progress.exerciseMinutesThisWeek, goals.weeklyExerciseMinutes)}%`],
        ['Health Score', '100', `${progress.healthScore}`, `${progress.healthScore}%`]
      ];

      const goalsTable = autoTable(doc, {
        startY: goalsY + 5,
        head: [['Goal', 'Target', 'Current', 'Progress']],
        body: goalsData.slice(1),
        theme: 'grid',
        headStyles: {
          fillColor: [102, 126, 234],
          textColor: 255,
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [240, 240, 250]
        },
        margin: { top: 10, left: 20, right: 20 },
        styles: {
          fontSize: 10,
          cellPadding: 8
        }
      });
      lastTableY = goalsTable ? goalsTable.finalY : 120;

      // Health History Chart
      const historyY = getSafeY(135);
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text('Recent Health History', 20, historyY);

      if (healthHistory.length > 0) {
        const recentHistory = healthHistory.slice(-10).reverse();
        const historyData = [
          ['Date', 'Time', 'Heart Rate', 'SpO2', 'GSR', 'Stress'],
          ...recentHistory.map(entry => [
            entry.date,
            new Date(entry.timestamp).toLocaleTimeString(),
            `${entry.heartRate} BPM`,
            `${entry.spO2}%`,
            `${entry.gsr} μS`,
            entry.stressLevel
          ])
        ];

        const historyTable = autoTable(doc, {
          startY: historyY + 5,
          head: [['Date', 'Time', 'Heart Rate', 'SpO2', 'GSR', 'Stress']],
          body: historyData.slice(1),
          theme: 'grid',
          headStyles: {
            fillColor: [102, 126, 234],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: [240, 240, 250]
          },
          margin: { top: 10, left: 20, right: 20 },
          styles: {
            fontSize: 8,
            cellPadding: 6
          }
        });
        lastTableY = historyTable ? historyTable.finalY : 160;
      }

      // Recommendations - use the last table Y position
      let recY = getSafeY(180);
      if (recY > pageHeight - 50) {
        doc.addPage();
        recY = 20;
      }

      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text('Personalized Recommendations', 20, recY);

      const recommendations = this.generateRecommendations(healthData, progress);
      const recData = recommendations.map((rec, index) => [index + 1, rec]);

      autoTable(doc, {
        startY: recY + 5,
        head: [['#', 'Recommendation']],
        body: recData,
        theme: 'grid',
        headStyles: {
          fillColor: [102, 126, 234],
          textColor: 255,
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [240, 240, 250]
        },
        margin: { top: 10, left: 20, right: 20 },
        styles: {
          fontSize: 9,
          cellPadding: 6
        },
        columnStyles: {
          0: { cellWidth: 15 },
          1: { cellWidth: 'auto' }
        }
      });

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          `${this.appName} v${this.appVersion} - Page ${i} of ${pageCount}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }

      // Save the PDF
      const fileName = `Health_Report_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);

      return { success: true, fileName };
    } catch (error) {
      console.error('PDF Export Error:', error);
      return { success: false, error: error.message };
    }
  }

  // Export data to CSV
  exportToCSV(healthHistory, userEmail = '') {
    try {
      if (!healthHistory || healthHistory.length === 0) {
        return { success: false, error: 'No health history data available' };
      }

      // Prepare data with headers
      const csvData = healthHistory.map(entry => ({
        Date: new Date(entry.timestamp).toLocaleDateString(),
        Time: new Date(entry.timestamp).toLocaleTimeString(),
        Heart_Rate_BPM: entry.heartRate,
        SpO2_Percent: entry.spO2,
        GSR_microsiemens: entry.gsr,
        Stress_Level: entry.stressLevel,
        User: userEmail || 'Anonymous'
      }));

      // Convert to CSV string
      const headers = Object.keys(csvData[0]).join(',');
      const rows = csvData.map(row =>
        Object.values(row).map(value =>
          typeof value === 'string' && value.includes(',') ? `"${value}"` : value
        ).join(',')
      );

      const csvString = [headers, ...rows].join('\n');

      // Create and download the CSV file
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const fileName = `Health_Data_${new Date().toISOString().split('T')[0]}.csv`;
      saveAs(blob, fileName);

      return { success: true, fileName };
    } catch (error) {
      console.error('CSV Export Error:', error);
      return { success: false, error: error.message };
    }
  }

  // Export data to Excel
  exportToExcel(healthHistory, goals, progress, userEmail = '') {
    try {
      // Create workbook
      const wb = XLSX.utils.book_new();

      // Health History Sheet
      if (healthHistory && healthHistory.length > 0) {
        const historyData = healthHistory.map(entry => ({
          Date: new Date(entry.timestamp).toLocaleDateString(),
          Time: new Date(entry.timestamp).toLocaleTimeString(),
          'Heart Rate (BPM)': entry.heartRate,
          'SpO2 (%)': entry.spO2,
          'GSR (μS)': entry.gsr,
          'Stress Level': entry.stressLevel
        }));

        const historyWS = XLSX.utils.json_to_sheet(historyData);
        XLSX.utils.book_append_sheet(wb, historyWS, 'Health History');
      }

      // Goals Progress Sheet
      const goalsData = {
        'Daily Breathing Exercises': {
          Target: goals.dailyBreathingExercises,
          Current: progress.breathingExercisesToday,
          'Progress (%)': this.getProgressPercentage(progress.breathingExercisesToday, goals.dailyBreathingExercises)
        },
        'Weekly Exercise Minutes': {
          Target: goals.weeklyExerciseMinutes,
          Current: progress.exerciseMinutesThisWeek,
          'Progress (%)': this.getProgressPercentage(progress.exerciseMinutesThisWeek, goals.weeklyExerciseMinutes)
        },
        'Health Score': {
          Target: 100,
          Current: progress.healthScore,
          'Progress (%)': progress.healthScore
        }
      };

      const goalsWS = XLSX.utils.json_to_sheet(goalsData);
      XLSX.utils.book_append_sheet(wb, goalsWS, 'Goals Progress');

      // Summary Sheet
      const summaryData = {
        'Report Generated': new Date().toLocaleString(),
        'User Email': userEmail || 'Anonymous',
        'Total Health Records': healthHistory?.length || 0,
        'Application': this.appName,
        'Version': this.appVersion
      };

      const summaryWS = XLSX.utils.json_to_sheet([summaryData]);
      XLSX.utils.book_append_sheet(wb, summaryWS, 'Summary');

      // Generate and download Excel file
      const fileName = `Health_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);

      return { success: true, fileName };
    } catch (error) {
      console.error('Excel Export Error:', error);
      return { success: false, error: error.message };
    }
  }

  // Email report directly
  async emailReport(healthData, healthHistory, goals, progress, recipientEmail, userEmail = '') {
    try {
      // Generate PDF first
      const pdfResult = this.exportToPDF(healthData, healthHistory, goals, progress, userEmail);

      if (!pdfResult.success) {
        return { success: false, error: 'Failed to generate PDF for email' };
      }

      // Note: In a real application, you would use EmailJS or a backend service
      // For this demo, we'll simulate the email sending and provide guidance

      const emailContent = {
        to: recipientEmail,
        subject: `Your Health Report - ${new Date().toLocaleDateString()}`,
        body: `
          <h2>Your Anxiety Monitor Health Report</h2>
          <p>Dear User,</p>
          <p>Your health report has been generated and is attached to this email.</p>
          <h3>Current Health Status:</h3>
          <ul>
            <li>Heart Rate: ${healthData.heartRate} BPM</li>
            <li>SpO2 Level: ${healthData.spO2}%</li>
            <li>GSR Level: ${healthData.gsr} μS</li>
            <li>Stress Level: ${healthData.stressLevel}</li>
            <li>Health Score: ${progress.healthScore}/100</li>
          </ul>
          <h3>Goals Progress:</h3>
          <ul>
            <li>Breathing Exercises: ${progress.breathingExercisesToday}/${goals.dailyBreathingExercises}</li>
            <li>Exercise Minutes: ${progress.exerciseMinutesThisWeek}/${goals.weeklyExerciseMinutes}</li>
          </ul>
          <p>Keep up the great work with your health monitoring!</p>
          <p>Best regards,<br>Anxiety Monitor Team</p>
        `,
        attachments: [pdfResult.fileName]
      };

      // Simulate email sending (in real app, use EmailJS or backend API)
      console.log('Email would be sent with:', emailContent);

      // Show success message to user
      alert(`Email simulation successful!\n\nTo: ${recipientEmail}\nSubject: ${emailContent.subject}\n\nNote: In a production environment, this would use EmailJS or a backend service to actually send the email with the PDF attachment.`);

      return {
        success: true,
        message: 'Email prepared successfully',
        emailData: emailContent
      };
    } catch (error) {
      console.error('Email Error:', error);
      return { success: false, error: error.message };
    }
  }

  // Print-friendly version
  printReport(healthData, healthHistory, goals, progress) {
    try {
      // Create print window
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        return { success: false, error: 'Failed to open print window' };
      }

      // Generate HTML content
      const printContent = this.generatePrintHTML(healthData, healthHistory, goals, progress);

      // Write content to print window
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Health Report - ${new Date().toLocaleDateString()}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
              color: #333;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #667eea;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .header h1 {
              color: #667eea;
              margin: 0 0 10px 0;
            }
            .header p {
              color: #666;
              margin: 0;
            }
            .section {
              margin-bottom: 30px;
            }
            .section h2 {
              color: #333;
              border-bottom: 1px solid #ddd;
              padding-bottom: 10px;
              margin-bottom: 15px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            table th, table td {
              border: 1px solid #ddd;
              padding: 12px;
              text-align: left;
            }
            table th {
              background-color: #667eea;
              color: white;
            }
            table tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            .status-normal { color: #10b981; font-weight: bold; }
            .status-elevated { color: #f59e0b; font-weight: bold; }
            .status-high { color: #ef4444; font-weight: bold; }
            .recommendations {
              background-color: #f0f9ff;
              padding: 15px;
              border-left: 4px solid #667eea;
            }
            .recommendations ol {
              margin: 0;
              padding-left: 20px;
            }
            .recommendations li {
              margin-bottom: 10px;
            }
            .footer {
              text-align: center;
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #ddd;
              color: #666;
              font-size: 12px;
            }
            @media print {
              body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
        </html>
      `);

      printWindow.document.close();

      // Trigger print dialog
      setTimeout(() => {
        printWindow.print();
      }, 500);

      return { success: true, message: 'Print dialog opened' };
    } catch (error) {
      console.error('Print Error:', error);
      return { success: false, error: error.message };
    }
  }

  // Helper methods
  getProgressPercentage(current, target) {
    return target > 0 ? Math.round((current / target) * 100) : 0;
  }

  getHeartRateStatus(hr) {
    if (hr < 60) return 'Low';
    if (hr <= 85) return 'Normal';
    if (hr <= 95) return 'Elevated';
    return 'High';
  }

  getHeartRateNote(hr) {
    if (hr < 60) return 'Consider consulting a doctor';
    if (hr <= 85) return 'Excellent heart rate';
    if (hr <= 95) return 'Monitor closely';
    return 'Seek medical attention if persistent';
  }

  getSpO2Status(spO2) {
    if (spO2 >= 95) return 'Normal';
    if (spO2 >= 90) return 'Mild';
    return 'Low';
  }

  getSpO2Note(spO2) {
    if (spO2 >= 95) return 'Good oxygen saturation';
    if (spO2 >= 90) return 'Monitor oxygen levels';
    return 'Consult healthcare provider';
  }

  getGSRStatus(gsr) {
    if (gsr <= 550) return 'Normal';
    if (gsr <= 580) return 'Elevated';
    return 'High';
  }

  getGSRNote(gsr) {
    if (gsr <= 550) return 'Normal stress response';
    if (gsr <= 580) return 'Elevated stress detected';
    return 'High stress level - consider relaxation';
  }

  getStressStatus(stress) {
    return stress;
  }

  getStressNote(stress) {
    if (stress === 'Normal') return 'Good stress management';
    if (stress === 'Elevated') return 'Practice stress reduction techniques';
    return 'Immediate stress management recommended';
  }

  getHealthScoreStatus(score) {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  }

  getHealthScoreNote(score) {
    if (score >= 80) return 'Outstanding health metrics';
    if (score >= 60) return 'Good overall health';
    if (score >= 40) return 'Some areas need attention';
    return 'Focus on health improvement';
  }

  generateRecommendations(healthData, progress) {
    const recommendations = [];

    // Heart rate recommendations
    if (healthData.heartRate > 85) {
      recommendations.push('Practice deep breathing exercises to lower heart rate');
      recommendations.push('Consider regular cardiovascular exercise');
    }

    // SpO2 recommendations
    if (healthData.spO2 < 95) {
      recommendations.push('Ensure proper ventilation in your environment');
      recommendations.push('Practice breathing exercises to improve oxygen intake');
    }

    // Stress recommendations
    if (healthData.stressLevel !== 'Normal') {
      recommendations.push('Take regular breaks and practice mindfulness');
      recommendations.push('Consider progressive muscle relaxation techniques');
      recommendations.push('Ensure adequate sleep and hydration');
    }

    // Goal-based recommendations
    if (progress.breathingExercisesToday < 2) {
      recommendations.push('Complete your daily breathing exercises for better stress management');
    }

    if (progress.healthScore < 70) {
      recommendations.push('Focus on improving your overall health score through regular monitoring');
    }

    // General recommendations
    recommendations.push('Maintain a consistent sleep schedule');
    recommendations.push('Stay hydrated throughout the day');
    recommendations.push('Take short walking breaks during work hours');

    return recommendations.slice(0, 6); // Limit to 6 recommendations
  }

  generatePrintHTML(healthData, healthHistory, goals, progress) {
    const recommendations = this.generateRecommendations(healthData, progress);

    return `
      <div class="header">
        <h1>❤️ Anxiety Monitor</h1>
        <p>Health Report</p>
        <p>Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
      </div>

      <div class="section">
        <h2>Current Health Status</h2>
        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>Value</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Heart Rate</td>
              <td>${healthData.heartRate} BPM</td>
              <td class="status-${this.getHeartRateStatus(healthData.heartRate).toLowerCase()}">${this.getHeartRateStatus(healthData.heartRate)}</td>
              <td>${this.getHeartRateNote(healthData.heartRate)}</td>
            </tr>
            <tr>
              <td>SpO2 Level</td>
              <td>${healthData.spO2}%</td>
              <td class="status-${this.getSpO2Status(healthData.spO2).toLowerCase()}">${this.getSpO2Status(healthData.spO2)}</td>
              <td>${this.getSpO2Note(healthData.spO2)}</td>
            </tr>
            <tr>
              <td>GSR Level</td>
              <td>${healthData.gsr} μS</td>
              <td class="status-${this.getGSRStatus(healthData.gsr).toLowerCase()}">${this.getGSRStatus(healthData.gsr)}</td>
              <td>${this.getGSRNote(healthData.gsr)}</td>
            </tr>
            <tr>
              <td>Stress Level</td>
              <td>${healthData.stressLevel}</td>
              <td class="status-${healthData.stressLevel.toLowerCase()}">${healthData.stressLevel}</td>
              <td>${this.getStressNote(healthData.stressLevel)}</td>
            </tr>
            <tr>
              <td>Health Score</td>
              <td>${progress.healthScore}/100</td>
              <td>${this.getHealthScoreStatus(progress.healthScore)}</td>
              <td>${this.getHealthScoreNote(progress.healthScore)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="section">
        <h2>Daily Goals Progress</h2>
        <table>
          <thead>
            <tr>
              <th>Goal</th>
              <th>Target</th>
              <th>Current</th>
              <th>Progress</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Breathing Exercises</td>
              <td>${goals.dailyBreathingExercises}/day</td>
              <td>${progress.breathingExercisesToday}</td>
              <td>${this.getProgressPercentage(progress.breathingExercisesToday, goals.dailyBreathingExercises)}%</td>
            </tr>
            <tr>
              <td>Exercise Minutes</td>
              <td>${goals.weeklyExerciseMinutes}/week</td>
              <td>${progress.exerciseMinutesThisWeek}</td>
              <td>${this.getProgressPercentage(progress.exerciseMinutesThisWeek, goals.weeklyExerciseMinutes)}%</td>
            </tr>
            <tr>
              <td>Health Score</td>
              <td>100</td>
              <td>${progress.healthScore}</td>
              <td>${progress.healthScore}%</td>
            </tr>
          </tbody>
        </table>
      </div>

      ${healthHistory && healthHistory.length > 0 ? `
      <div class="section">
        <h2>Recent Health History</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Heart Rate</th>
              <th>SpO2</th>
              <th>GSR</th>
              <th>Stress</th>
            </tr>
          </thead>
          <tbody>
            ${healthHistory.slice(-10).reverse().map(entry => `
              <tr>
                <td>${entry.date}</td>
                <td>${new Date(entry.timestamp).toLocaleTimeString()}</td>
                <td>${entry.heartRate} BPM</td>
                <td>${entry.spO2}%</td>
                <td>${entry.gsr} μS</td>
                <td>${entry.stressLevel}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ` : ''}

      <div class="section">
        <h2>Personalized Recommendations</h2>
        <div class="recommendations">
          <ol>
            ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
          </ol>
        </div>
      </div>

      <div class="footer">
        <p>Generated by Anxiety Monitor v${this.appVersion}</p>
        <p>This report is for informational purposes only and should not replace professional medical advice.</p>
      </div>
    `;
  }
}

export const dataExporter = new DataExporter();