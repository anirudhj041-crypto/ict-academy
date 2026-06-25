const http = require('http');

const data = JSON.stringify({
  email: 'admin@bloodbank.com',
  password: 'adminpassword123'
});

const options = {
  hostname: '127.0.0.1',
  port: 5000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  let responseData = '';
  res.on('data', (chunk) => { responseData += chunk; });
  res.on('end', () => {
    console.log('Response Body:', responseData);
    process.exit(0);
  });
});

req.on('error', (error) => {
  console.error('Connection Error:', error.message);
  process.exit(1);
});

req.write(data);
req.end();
