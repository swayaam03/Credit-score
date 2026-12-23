import api from './api';

export const reportService = {
  async getReportData() {
    const { data } = await api.get('/report');
    return data;
  },

  async downloadPdf() {
    const response = await api.get('/report/pdf', { responseType: 'blob' });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'CreditBoost-Educational-Credit-Report.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
