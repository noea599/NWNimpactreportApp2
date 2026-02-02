'use client';

import { useState, useRef, useCallback } from 'react';

export default function Home() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    reportType: '',
    timePeriod: '',
    purpose: '',
    additionalNotes: '',
    deadline: '',
  });
  const [files, setFiles] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [generatedReport, setGeneratedReport] = useState(null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const reportTypes = [
    { value: 'monthly', label: '📊 Monthly/Quarterly Impact Report (10-20 posts)', description: 'Comprehensive overview of your social media impact over a month or quarter' },
    { value: 'event', label: '🎓 Event Recap Report (5-10 posts)', description: 'Focused summary of a specific event or program' },
    { value: 'alumni', label: '👥 Alumni Success Compilation (3-8 posts)', description: 'Showcase alumni achievements and success stories' },
    { value: 'fundraising', label: '⚡ Quick Fundraising Snapshot (2-4 posts)', description: 'Concise impact summary for donors and stakeholders' },
  ];

  const deadlines = [
    { value: 'urgent', label: '🔴 Urgent (24 hours)' },
    { value: 'soon', label: '🟡 Soon (2-3 days)' },
    { value: 'week', label: '🟢 This Week' },
    { value: 'flexible', label: '⚪ Flexible (No rush)' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = useCallback((selectedFiles) => {
    const validFiles = Array.from(selectedFiles).filter(file => 
      file.type.startsWith('image/') && file.size <= 10 * 1024 * 1024
    );
    
    if (validFiles.length !== selectedFiles.length) {
      setError('Some files were skipped. Only images under 10MB are allowed.');
      setTimeout(() => setError(null), 3000);
    }

    // Convert files to base64 for preview and API
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFiles(prev => [...prev, {
          name: file.name,
          type: file.type,
          size: file.size,
          base64: e.target.result,
          preview: e.target.result,
        }]);
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (files.length === 0) {
      setError('Please upload at least one screenshot');
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setError(null);
    setGeneratedReport(null);

    // Simulate progress updates
    const progressSteps = [
      { percent: 10, message: '📤 Uploading screenshots...' },
      { percent: 30, message: '🔍 Analyzing social media content...' },
      { percent: 50, message: '📊 Extracting engagement metrics...' },
      { percent: 70, message: '✍️ Writing impact narrative...' },
      { percent: 85, message: '🎨 Formatting report...' },
      { percent: 95, message: '✅ Finalizing...' },
    ];

    let stepIndex = 0;
    const progressInterval = setInterval(() => {
      if (stepIndex < progressSteps.length) {
        setProgress(progressSteps[stepIndex].percent);
        setProgressMessage(progressSteps[stepIndex].message);
        stepIndex++;
      }
    }, 2000);

    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          images: files.map(f => ({
            name: f.name,
            type: f.type,
            base64: f.base64,
          })),
        }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate report');
      }

      const data = await response.json();
      setProgress(100);
      setProgressMessage('✨ Report generated successfully!');
      setGeneratedReport(data.report);
    } catch (err) {
      clearInterval(progressInterval);
      setError(err.message || 'Something went wrong. Please try again.');
      setProgress(0);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadReport = () => {
    if (!generatedReport) return;
    
    const blob = new Blob([generatedReport], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NWN_Impact_Report_${formData.timePeriod || 'Report'}_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      reportType: '',
      timePeriod: '',
      purpose: '',
      additionalNotes: '',
      deadline: '',
    });
    setFiles([]);
    setGeneratedReport(null);
    setProgress(0);
    setError(null);
  };

  const selectedReportType = reportTypes.find(r => r.value === formData.reportType);

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <header className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-nwn-gold to-nwn-gold-light flex items-center justify-center shadow-lg">
              <span className="text-3xl">📊</span>
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
            NWN Impact Report Generator
          </h1>
          <p className="text-nwn-gold text-lg">
            AI-Powered • Professional • Instant Results
          </p>
        </header>

        {/* Main Form Card */}
        <div className="card rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
          {/* Success State */}
          {generatedReport ? (
            <div className="p-8">
              <div className="text-center mb-6">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center success-icon">
                  <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-nwn-navy mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                  Report Generated Successfully!
                </h2>
                <p className="text-gray-600">Your AI-powered impact report is ready</p>
              </div>

              {/* Report Preview */}
              <div className="bg-nwn-cream rounded-xl p-6 mb-6 max-h-96 overflow-y-auto report-preview">
                <pre className="whitespace-pre-wrap text-sm text-nwn-navy font-body">
                  {generatedReport}
                </pre>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={downloadReport}
                  className="flex-1 btn-primary text-nwn-navy font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Report
                </button>
                <button
                  onClick={resetForm}
                  className="flex-1 border-2 border-nwn-navy text-nwn-navy font-semibold py-3 px-6 rounded-xl hover:bg-nwn-navy hover:text-white transition-colors"
                >
                  Generate Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
              {/* Progress Bar (shown during generation) */}
              {isGenerating && (
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-nwn-navy mb-2">
                    <span>{progressMessage}</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="progress-bar h-full rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {/* Section 1: Your Information */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <span className="step-number w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                  <h2 className="text-xl font-semibold text-nwn-navy" style={{ fontFamily: 'Playfair Display, serif' }}>
                    Your Information
                  </h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      disabled={isGenerating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-nwn-gold focus:border-nwn-gold"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Your Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      disabled={isGenerating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-nwn-gold focus:border-nwn-gold"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>
              </section>

              {/* Section 2: Report Type */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <span className="step-number w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                  <h2 className="text-xl font-semibold text-nwn-navy" style={{ fontFamily: 'Playfair Display, serif' }}>
                    Report Type
                  </h2>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    What kind of report do you need? <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="reportType"
                    value={formData.reportType}
                    onChange={handleInputChange}
                    required
                    disabled={isGenerating}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-nwn-gold focus:border-nwn-gold bg-white"
                  >
                    <option value="">Select report type...</option>
                    {reportTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  {selectedReportType && (
                    <p className="mt-2 text-sm text-nwn-navy-light bg-nwn-cream px-3 py-2 rounded-lg">
                      💡 {selectedReportType.description}
                    </p>
                  )}
                </div>
              </section>

              {/* Section 3: Upload Screenshots */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <span className="step-number w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
                  <h2 className="text-xl font-semibold text-nwn-navy" style={{ fontFamily: 'Playfair Display, serif' }}>
                    Upload Screenshots
                  </h2>
                </div>
                
                {/* Drop Zone */}
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => !isGenerating && fileInputRef.current?.click()}
                  className={`upload-zone rounded-xl p-8 text-center cursor-pointer ${dragOver ? 'drag-over' : ''} ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e.target.files)}
                    className="hidden"
                    disabled={isGenerating}
                  />
                  <div className="text-5xl mb-3">📸</div>
                  <p className="text-nwn-navy font-medium mb-1">Click to upload or drag & drop</p>
                  <p className="text-sm text-gray-500">Facebook, Instagram, LinkedIn, Twitter/X screenshots (PNG, JPG)</p>
                </div>

                {/* File Previews */}
                {files.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">{files.length} file(s) selected</p>
                    <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                      {files.map((file, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={file.preview}
                            alt={file.name}
                            className="thumbnail w-full h-16 object-cover rounded-lg"
                          />
                          {!isGenerating && (
                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Best Practices */}
                <div className="mt-4 bg-nwn-cream rounded-xl p-4">
                  <p className="font-medium text-nwn-navy mb-2">✅ Best Screenshot Practices</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Capture full post including date/timestamp</li>
                    <li>• Include caption text (don't crop it out)</li>
                    <li>• Show engagement metrics if visible</li>
                    <li>• Take high-quality, readable images</li>
                  </ul>
                </div>
              </section>

              {/* Section 4: Additional Details */}
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <span className="step-number w-8 h-8 rounded-full flex items-center justify-center text-sm">4</span>
                  <h2 className="text-xl font-semibold text-nwn-navy" style={{ fontFamily: 'Playfair Display, serif' }}>
                    Additional Details
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Time Period <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="timePeriod"
                      value={formData.timePeriod}
                      onChange={handleInputChange}
                      required
                      disabled={isGenerating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-nwn-gold focus:border-nwn-gold"
                      placeholder="e.g., January 2025, Q4 2024"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Purpose/Audience
                    </label>
                    <input
                      type="text"
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleInputChange}
                      disabled={isGenerating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-nwn-gold focus:border-nwn-gold"
                      placeholder="e.g., Board meeting, Grant application, Donor update"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Additional Context/Notes
                    </label>
                    <textarea
                      name="additionalNotes"
                      value={formData.additionalNotes}
                      onChange={handleInputChange}
                      disabled={isGenerating}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-nwn-gold focus:border-nwn-gold resize-none"
                      placeholder="Any special instructions or areas to emphasize..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      When do you need this? <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleInputChange}
                      required
                      disabled={isGenerating}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-nwn-gold focus:border-nwn-gold bg-white"
                    >
                      <option value="">Select deadline...</option>
                      {deadlines.map(d => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isGenerating || files.length === 0}
                className="w-full btn-primary text-nwn-navy font-bold py-4 px-6 rounded-xl text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Report...
                  </>
                ) : (
                  <>
                    <span>🚀</span>
                    Generate Impact Report
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-nwn-gold">
            <span className="font-semibold" style={{ fontFamily: 'Playfair Display, serif' }}>
              Navigating with Noel Foundation
            </span>
          </div>
          <p className="text-white/70 text-sm mt-1">
            Learn & Earn • Building Sustainability • 100% Track Record
          </p>
        </footer>
      </div>
    </main>
  );
}
