const asyncHandler = require('../utils/asyncHandler');
const { recalculateCreditProfile } = require('../services/creditProfileService');
const { generateCreditReportPdf } = require('../services/pdfReportService');

const getReportData = asyncHandler(async (req, res) => {
  const state = await recalculateCreditProfile(req.user, { recordSnapshot: false });

  res.json({
    success: true,
    reportMetadata: {
      generatedAt: new Date(),
      reportType: 'Educational Credit Health Summary',
      disclaimer:
        'Application-generated educational report based on user-provided data. Not an official CIBIL, Experian, Equifax, or TransUnion bureau report.',
    },
    user: req.user.toSafeJSON(),
    profile: state.profile,
    metrics: state.metrics,
    accounts: state.accounts,
    payments: state.payments,
    recommendations: state.recommendations,
  });
});

const downloadReportPdf = asyncHandler(async (req, res) => {
  const state = await recalculateCreditProfile(req.user, { recordSnapshot: false });
  const pdfBuffer = await generateCreditReportPdf({
    user: req.user.toSafeJSON(),
    profile: state.profile,
    accounts: state.accounts,
    payments: state.payments,
    metrics: state.metrics,
    recommendations: state.recommendations,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="CreditBoost-Educational-Credit-Report.pdf"');
  res.setHeader('Content-Length', pdfBuffer.length);
  res.send(pdfBuffer);
});

module.exports = {
  getReportData,
  downloadReportPdf,
};
