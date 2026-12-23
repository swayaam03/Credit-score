const PDFDocument = require('pdfkit');

function formatCurrency(val) {
  return `INR ${Number(val || 0).toLocaleString('en-IN')}`;
}

function formatDate(dateVal) {
  if (!dateVal) return 'N/A';
  return new Date(dateVal).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function generateCreditReportPdf({ user, profile, accounts, payments, metrics, recommendations }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 45, size: 'A4' });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header Banner
      doc.rect(0, 0, doc.page.width, 95).fill('#0F172A');
      doc
        .fillColor('#FFFFFF')
        .fontSize(20)
        .font('Helvetica-Bold')
        .text('CreditBoost', 45, 25);
      doc
        .fillColor('#93C5FD')
        .fontSize(10)
        .font('Helvetica')
        .text('Smart Credit Score Improvement Platform — Educational Credit Health Summary', 45, 50);
      doc
        .fillColor('#CBD5E1')
        .fontSize(9)
        .text(`Generated on: ${formatDate(new Date())}`, 45, 68);

      // Mandatory Educational Disclaimer Box
      doc.y = 110;
      doc
        .roundedRect(45, 110, doc.page.width - 90, 44, 6)
        .fillAndStroke('#EFF6FF', '#93C5FD');
      doc
        .fillColor('#1E3A8A')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text('IMPORTANT EDUCATIONAL DISCLAIMER', 57, 119);
      doc
        .fillColor('#1E40AF')
        .font('Helvetica')
        .fontSize(8.5)
        .text(
          'This is an application-generated educational report based on self-entered data and an illustrative scoring model. It is NOT an official credit bureau (CIBIL, Experian, Equifax, or TransUnion) report.',
          57,
          132,
          { width: doc.page.width - 114 }
        );

      // User & Simulated Score Summary
      doc.y = 170;
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(13).text('1. Profile & Simulated Score Overview', 45);
      doc.moveDown(0.5);

      const startY = doc.y;
      doc.roundedRect(45, startY, doc.page.width - 90, 76, 6).stroke('#CBD5E1');
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A');
      doc.text(`Account Holder: ${user.name}`, 57, startY + 12);
      doc.font('Helvetica').fontSize(9.5).fillColor('#334155');
      doc.text(`Email: ${user.email}`, 57, startY + 28);
      doc.text(`Employment: ${String(user.employmentType || '').replace(/_/g, ' ')}`, 57, startY + 43);
      doc.text(`Monthly Income: ${formatCurrency(user.monthlyIncome)}`, 57, startY + 58);

      const delta = profile.currentScore - profile.previousScore;
      const deltaLabel = delta >= 0 ? `+${delta} pts vs prior` : `${delta} pts vs prior`;
      doc.font('Helvetica-Bold').fontSize(22).fillColor('#2563EB');
      doc.text(`${profile.currentScore} / 900`, 360, startY + 12, { align: 'right', width: 175 });
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A');
      doc.text(`Illustrative Category: ${profile.scoreCategory}`, 360, startY + 40, { align: 'right', width: 175 });
      doc.font('Helvetica').fontSize(9).fillColor('#475569');
      doc.text(`Simulated Trend: ${deltaLabel}`, 360, startY + 56, { align: 'right', width: 175 });

      // Financial Metrics Summary
      doc.y = startY + 94;
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(13).text('2. Financial & Utilization Summary', 45);
      doc.moveDown(0.4);

      const finRows = [
        ['Total Active Accounts', `${metrics.activeAccountsCount} (${metrics.revolvingCount} revolving, ${metrics.installmentCount} installment)`],
        ['Total Revolving Credit Limit', formatCurrency(metrics.totalCreditLimit)],
        ['Total Outstanding Debt', formatCurrency(metrics.totalOutstandingDebt)],
        ['Current Credit Utilization', `${metrics.utilizationRate}%`],
        ['Total Monthly EMI Obligations', formatCurrency(metrics.totalMonthlyEmi)],
        ['Recent Credit Inquiries (12m)', `${profile.recentInquiries}`],
      ];

      finRows.forEach(([label, value]) => {
        const rowY = doc.y;
        doc.font('Helvetica').fontSize(9.5).fillColor('#475569').text(label, 52, rowY);
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#0F172A').text(value, 280, rowY, { align: 'right', width: 255 });
        doc.moveDown(0.45);
      });

      // Credit Factors Breakdown
      doc.moveDown(0.6);
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(13).text('3. Illustrative Credit Health Factors', 45);
      doc.moveDown(0.4);

      const factors = Object.values(profile.creditFactors || {});
      factors.forEach((factor) => {
        if (doc.y > 720) doc.addPage();
        const y = doc.y;
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#0F172A')
          .text(`${factor.label} (${factor.weight}% model weight) — ${factor.status} [${factor.impact}]`, 52, y);
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#334155')
          .text(`Metric: ${factor.metricDisplay} | ${factor.explanation}`, 52, y + 14, { width: 490 });
        doc.moveDown(1.3);
      });

      // Credit Accounts
      if (doc.y > 670) doc.addPage();
      doc.moveDown(0.4);
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(13).text('4. Tracked Credit Accounts & Loans', 45);
      doc.moveDown(0.4);

      if (accounts.length === 0) {
        doc.font('Helvetica').fontSize(9.5).fillColor('#64748B').text('No credit accounts recorded.', 52);
      } else {
        accounts.forEach((acc) => {
          if (doc.y > 730) doc.addPage();
          const util = acc.creditLimit > 0 ? `${((acc.outstandingBalance / acc.creditLimit) * 100).toFixed(1)}%` : 'N/A';
          doc
            .font('Helvetica-Bold')
            .fontSize(9.5)
            .fillColor('#0F172A')
            .text(
              `${acc.lenderName} (${String(acc.accountType).replace(/_/g, ' ')}) — Opened ${formatDate(acc.openingDate)}`,
              52
            );
          doc
            .font('Helvetica')
            .fontSize(8.8)
            .fillColor('#475569')
            .text(
              `Balance: ${formatCurrency(acc.outstandingBalance)} | Limit: ${formatCurrency(acc.creditLimit)} | Utilization: ${util} | Monthly EMI: ${formatCurrency(acc.monthlyEmi)}`,
              52
            );
          doc.moveDown(0.5);
        });
      }

      // Payment History Snapshot
      if (doc.y > 680) doc.addPage();
      doc.moveDown(0.4);
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(13).text('5. Payment Records', 45);
      doc.moveDown(0.4);

      if (payments.length === 0) {
        doc.font('Helvetica').fontSize(9.5).fillColor('#64748B').text('No payment entries recorded.', 52);
      } else {
        payments.slice(0, 12).forEach((pay) => {
          if (doc.y > 740) doc.addPage();
          const status = String(pay.effectiveStatus || pay.paymentStatus || 'upcoming').toUpperCase();
          doc
            .font('Helvetica')
            .fontSize(9)
            .fillColor('#1E293B')
            .text(
              `• ${pay.title} | ${formatCurrency(pay.amount)} | Due: ${formatDate(pay.dueDate)} | Status: ${status}`,
              52
            );
          doc.moveDown(0.35);
        });
      }

      // Actionable Recommendations
      if (doc.y > 660) doc.addPage();
      doc.moveDown(0.5);
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(13).text('6. Personalized Improvement Recommendations', 45);
      doc.moveDown(0.4);

      recommendations.slice(0, 8).forEach((rec, idx) => {
        if (doc.y > 720) doc.addPage();
        doc
          .font('Helvetica-Bold')
          .fontSize(9.5)
          .fillColor('#0F172A')
          .text(`${idx + 1}. [${rec.priority} Priority | ${rec.status.toUpperCase()}] ${rec.title}`, 52);
        doc
          .font('Helvetica')
          .fontSize(8.8)
          .fillColor('#334155')
          .text(`Action: ${rec.recommendedAction}`, 62, doc.y, { width: 480 });
        doc.moveDown(0.5);
      });

      // Footer note
      doc.moveDown(1);
      doc
        .font('Helvetica-Oblique')
        .fontSize(8)
        .fillColor('#64748B')
        .text(
          'Disclaimer: CreditBoost educational estimates do not represent official bureau calculations and do not guarantee specific credit score changes.',
          45,
          doc.y,
          { align: 'center', width: doc.page.width - 90 }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateCreditReportPdf };
