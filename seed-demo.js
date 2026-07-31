// Run this ONCE while your server is running locally (npm start in another terminal):
//   node seed-demo.js
//
// It logs in as admin, creates one demo shipment "in transit", and prints the
// tracking number + phone number to punch into track.html to test the unlock flow.

require('dotenv').config();

const API = 'http://localhost:3000';

async function main() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD;

  // 1. Log in as admin
  const loginRes = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok) {
    console.error('❌ Login failed:', loginData.error);
    console.error('   Check ADMIN_USERNAME / ADMIN_PASSWORD in your .env match what the server seeded on first run.');
    process.exit(1);
  }
  const token = loginData.token;
  console.log('✅ Logged in as admin');

  // 2. Create a demo shipment
  const demoPhone = '+1 214 555 0199';

  const shipment = {
    status: 'In Transit',
    pct: 55,
    sender: {
      name: 'TechCore Industries',
      address: '18 Zhongguancun St',
      city: 'Beijing, CN',
      zip: '100080',
      tel: '+86 10 5550 1234',
      email: 'logistics@techcore.cn'
    },
    receiver: {
      name: 'Marco Electronics GmbH',
      address: '3920 Westview Plaza',
      city: 'Dallas, TX',
      zip: '75211',
      tel: demoPhone,
      email: 'import@marco.de'
    },
    package: {
      content: 'Semiconductor Components',
      qty: '6 Units',
      weight: '48kg',
      from: 'Shenzhen, China',
      orderType: 'Paid',
      shipDate: '2026-07-18',
      expDate: '2026-07-30'
    },
    journey: [
      { location: 'Shenzhen, China', country: 'CN', type: 'pickup', event: 'Shipment Picked Up from Warehouse', date: 'Jul 18, 2026', time: '09:14 AM', done: true },
      { location: 'Guangzhou Airport, China', country: 'CN', type: 'flight', event: 'Departed Origin — Customs Cleared', date: 'Jul 19, 2026', time: '11:45 PM', done: true },
      { location: 'Dubai International, UAE', country: 'AE', type: 'transit', event: 'Transit Hub — Connecting Flight', date: 'Jul 20, 2026', time: '04:22 AM', done: true },
      { location: 'Dallas Hub, TX', country: 'US', type: 'sort', event: 'In Sorting Facility — Processing', date: 'Jul 22, 2026', time: '02:30 PM', done: false, active: true },
      { location: 'Dallas, TX USA', country: 'US', type: 'delivery', event: 'Out for Local Delivery', date: '—', time: '—', done: false },
      { location: '3920 Westview Plaza, Dallas', country: 'US', type: 'delivered', event: 'Delivered to Recipient', date: '—', time: '—', done: false }
    ]
  };

  const createRes = await fetch(`${API}/api/shipments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(shipment)
  });
  const created = await createRes.json();
  if (!createRes.ok) {
    console.error('❌ Create failed:', created.error);
    process.exit(1);
  }

  console.log('✅ Demo shipment created!\n');
  console.log('   Tracking number:', created.id);
  console.log('   Recipient phone:', demoPhone);
  console.log('\nUse those two values in the tracking modal on track.html to test the unlock flow.');
}

main().catch(err => {
  console.error('❌ Script error:', err.message);
  process.exit(1);
});