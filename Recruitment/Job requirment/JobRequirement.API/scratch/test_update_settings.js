const https = require('https');

const data = JSON.stringify({
  settingsId: 0,
  companyName: "Test Corp",
  companyTagline: "Tagline",
  companyDescription: "Description",
  companyEmail: "test@corp.com",
  companyPhone: "1234567890",
  companyAddress: "Address",
  primaryColor: "#0f766e",
  accentColor: "#10b981",
  bgColor: "#ffffff",
  textColor: "#1f2937",
  logoUrl: "/tracket-logo.svg",
  coverImageUrl: "",
  headerTitle: "Welcome",
  headerSubtitle: "Jobs",
  applyButtonText: "Apply",
  jobListLayout: "table",
  footerTitle: "Footer",
  showHeroSection: true,
  showFilters: true,
  allowJobSearch: true,
  showSalary: true,
  showApplicants: true,
  showPoweredByTracket: true,
  showPrivacyPolicy: true,
  showTermsCondition: true
});

const options = {
  hostname: 'localhost',
  port: 55461,
  path: '/api/CareerSite/update-settings',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  },
  rejectUnauthorized: false
};

const req = https.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  let responseData = '';
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  res.on('end', () => {
    console.log('Response:', responseData);
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(data);
req.end();
