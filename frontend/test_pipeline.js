import fs from 'fs';
import path from 'path';

const API_BASE_URL = 'http://localhost:8000/api';

async function runTest() {
  try {
    console.log('--- spendlens ml integration test ---');
    
    // 1. read csv
    const filePath = path.resolve('../backend/sample_data/transactions.csv');
    const fileBuffer = fs.readFileSync(filePath);
    const blob = new Blob([fileBuffer], { type: 'text/csv' });
    
    // 2. test /upload endpoint
    console.log('[1/5] testing /api/upload...');
    const formData = new FormData();
    formData.append('file', blob, 'transactions.csv');
    const uploadRes = await fetch(`${API_BASE_URL}/upload`, { method: 'POST', body: formData });
    if (!uploadRes.ok) throw new Error(await uploadRes.text());
    const uploadData = await uploadRes.json();
    let transactions = uploadData.transactions;
    console.log(`  > ok. parsed ${transactions.length} rows.`);

    // 3. test /categorize endpoint
    console.log('[2/5] testing /api/categorize...');
    const catRes = await fetch(`${API_BASE_URL}/categorize`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions })
    });
    if (!catRes.ok) throw new Error(await catRes.text());
    transactions = (await catRes.json()).results;
    console.log(`  > ok. first row category: ${transactions[0].predicted_category}`);

    // 4. test /anomaly endpoint
    console.log('[3/5] testing /api/anomaly...');
    const anomRes = await fetch(`${API_BASE_URL}/anomaly`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions })
    });
    if (!anomRes.ok) throw new Error(await anomRes.text());
    transactions = (await anomRes.json()).results;
    const anomalies = transactions.filter(t => t.is_anomaly).length;
    console.log(`  > ok. found ${anomalies} anomalies.`);

    // 5. test /cluster endpoint
    console.log('[4/5] testing /api/cluster...');
    const clusterRes = await fetch(`${API_BASE_URL}/cluster`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions })
    });
    if (!clusterRes.ok) throw new Error(await clusterRes.text());
    transactions = (await clusterRes.json()).results;
    console.log(`  > ok. clustered into behavior groups.`);

    // 6. test /forecast endpoint
    console.log('[5/5] testing /api/forecast...');
    const forecastRes = await fetch(`${API_BASE_URL}/forecast`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions })
    });
    if (!forecastRes.ok) throw new Error(await forecastRes.text());
    const forecast = await forecastRes.json();
    console.log(`  > ok. forecast returned ${forecast.forecast.length} future points.`);

    console.log('\n✅ all backend endpoints passed.');

  } catch (err) {
    console.error('\n❌ test failed:', err);
    process.exit(1);
  }
}

runTest();
