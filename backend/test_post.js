const http = require('http');

const data = JSON.stringify({
  subject: 'Test Class',
  day: 'Monday',
  time_start: '09:00',
  time_end: '10:00',
  location: 'Lab 1',
  professor: 'Prof. Tester',
  color: '#ffffff'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/schedules',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  console.log(`statusCode: ${res.statusCode}`);
  res.on('data', d => process.stdout.write(d));
});

req.on('error', error => console.error(error));
req.write(data);
req.end();
