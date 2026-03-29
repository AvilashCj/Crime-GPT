require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const { analyzeCrimeData } = require('./crimeAnalyzer');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// File upload config
const upload = multer({ dest: path.join(__dirname, 'uploads/') });
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}

// ── In-Memory Data Store (replaces MongoDB for portability) ──────────────────

const store = {
  officers: [
    { id: 'off-1', name: 'Ravi Kumar', badge: 'KA-201', status: 'available', lat: 12.9716, lng: 77.5946, zone: 'Koramangala' },
    { id: 'off-2', name: 'Sonia Singh', badge: 'KA-202', status: 'on_patrol', lat: 12.9816, lng: 77.5846, zone: 'Indiranagar' },
    { id: 'off-3', name: 'Abdul Khan', badge: 'KA-203', status: 'responding', lat: 12.9616, lng: 77.6046, zone: 'MG Road' },
    { id: 'off-4', name: 'Vikram Seth', badge: 'KA-204', status: 'on_patrol', lat: 12.9416, lng: 77.6246, zone: 'BTM Layout' },
    { id: 'off-5', name: 'Priya Reddy', badge: 'KA-205', status: 'available', lat: 12.9916, lng: 77.6446, zone: 'Whitefield' },
    { id: 'off-6', name: 'Kushal Pal', badge: 'KA-206', status: 'responding', lat: 12.9516, lng: 77.5746, zone: 'Basavanagudi' }
  ],
  incidents: [
    { id: 'inc-1', type: 'Theft', area: 'Koramangala', severity: 3, status: 'active', lat: 12.9716, lng: 77.5946, time: '10:00', description: 'Street snatching reported near signal.' },
    { id: 'inc-2', type: 'Assault', area: 'Indiranagar', severity: 5, status: 'active', lat: 12.9816, lng: 77.5846, time: '22:00', description: 'Public dispute reported near metro.' },
    { id: 'inc-3', type: 'Robbery', area: 'MG Road', severity: 4, status: 'active', lat: 12.9616, lng: 77.6046, time: '14:30', description: 'Commercial robbery report.' }
  ],
  notifications: [
    { id: 'notif-1', title: 'High Risk Alert', message: 'Indiranagar showing high crime density peaks.', time: '2 mins ago' }
  ],
  hotspots: [
    { id: 'Koramangala', lat: 12.9716, lng: 77.5946, riskScore: 8, dominantCrime: 'Theft', totalCrimes: 125, district: 'South' },
    { id: 'Indiranagar', lat: 12.9816, lng: 77.5846, riskScore: 9, dominantCrime: 'Assault', totalCrimes: 89, district: 'East' },
    { id: 'MG Road', lat: 12.9616, lng: 77.6046, riskScore: 7, dominantCrime: 'Robbery', totalCrimes: 45, district: 'Central' },
    { id: 'BTM Layout', lat: 12.9416, lng: 77.6246, riskScore: 6, dominantCrime: 'Theft', totalCrimes: 34, district: 'South' },
    { id: 'Whitefield', lat: 12.9916, lng: 77.6446, riskScore: 8, dominantCrime: 'Vandalism', totalCrimes: 76, district: 'East' },
    { id: 'Basavanagudi', lat: 12.9516, lng: 77.5746, riskScore: 5, dominantCrime: 'Theft', totalCrimes: 23, district: 'South' }
  ],
  timeAnalysis: [],
  center: { lat: 12.9716, lng: 77.5946 } // Default Bangalore
};


// ── Officer Routes ───────────────────────────────────────────────────────────

app.get('/api/officers', (req, res) => {
  res.json({ officers: store.officers });
});

app.get('/api/officers/:id', (req, res) => {
  const officer = store.officers.find(o => o.id === req.params.id);
  if (!officer) return res.status(404).json({ error: 'Officer not found' });
  res.json(officer);
});

app.post('/api/officers', (req, res) => {
  const officer = {
    id: `off-${uuidv4().slice(0, 6)}`,
    ...req.body,
    status: req.body.status || 'available',
  };
  store.officers.push(officer);
  io.emit('officer_added', officer);
  res.status(201).json(officer);
});

app.put('/api/officers/:id', (req, res) => {
  const idx = store.officers.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Officer not found' });
  store.officers[idx] = { ...store.officers[idx], ...req.body };
  io.emit('officer_updated', store.officers[idx]);
  res.json(store.officers[idx]);
});

app.delete('/api/officers/:id', (req, res) => {
  const idx = store.officers.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Officer not found' });
  const removed = store.officers.splice(idx, 1);
  io.emit('officer_removed', removed[0]);
  res.json({ message: 'Officer removed', officer: removed[0] });
});

// ── Incident Routes ──────────────────────────────────────────────────────────

app.get('/api/incidents', (req, res) => {
  const { status, type } = req.query;
  let filtered = store.incidents;
  if (status) filtered = filtered.filter(i => i.status === status);
  if (type) filtered = filtered.filter(i => i.type === type);
  res.json({ incidents: filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) });
});

app.post('/api/incidents', upload.single('image'), (req, res) => {
  const incident = {
    id: `inc-${uuidv4().slice(0, 6)}`,
    type: req.body.type,
    severity: parseInt(req.body.severity) || 3,
    lat: parseFloat(req.body.lat),
    lng: parseFloat(req.body.lng),
    description: req.body.description,
    reportedBy: req.body.reportedBy || 'Unknown',
    timestamp: new Date().toISOString(),
    status: 'active',
    image: req.file ? req.file.filename : null,
  };
  store.incidents.unshift(incident);

  // Auto-create notification for high-severity
  if (incident.severity >= 4) {
    const notification = {
      id: `n-${uuidv4().slice(0, 6)}`,
      type: incident.severity >= 5 ? 'emergency' : 'alert',
      title: `${incident.severity >= 5 ? '🚨 Emergency' : '⚠️ Alert'}: ${incident.type}`,
      message: incident.description,
      timestamp: incident.timestamp,
      read: false,
      priority: incident.severity >= 5 ? 'critical' : 'high',
    };
    store.notifications.unshift(notification);
    io.emit('notification', notification);
  }

  io.emit('incident_reported', incident);
  res.status(201).json(incident);
});

app.put('/api/incidents/:id', (req, res) => {
  const idx = store.incidents.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Incident not found' });
  store.incidents[idx] = { ...store.incidents[idx], ...req.body };
  io.emit('incident_updated', store.incidents[idx]);
  res.json(store.incidents[idx]);
});

// ── Notification Routes ──────────────────────────────────────────────────────

app.get('/api/notifications', (req, res) => {
  res.json({ notifications: store.notifications });
});

app.put('/api/notifications/:id/read', (req, res) => {
  const notification = store.notifications.find(n => n.id === req.params.id);
  if (!notification) return res.status(404).json({ error: 'Notification not found' });
  notification.read = true;
  res.json(notification);
});

app.put('/api/notifications/read-all', (req, res) => {
  store.notifications.forEach(n => n.read = true);
  res.json({ message: 'All notifications marked as read' });
});

// ── Dashboard Stats ──────────────────────────────────────────────────────────

app.get('/api/dashboard/stats', (req, res) => {
  const activeIncidents = store.incidents.filter(i => i.status === 'active').length;
  const onPatrol = store.officers.filter(o => o.status === 'on_patrol').length;
  const totalOfficers = store.officers.length;
  const criticalAlerts = store.notifications.filter(n => n.priority === 'critical' && !n.read).length;

  // Calculate live coverage if possible
  const coveragePercent = totalOfficers > 0 ? Math.round((onPatrol / totalOfficers) * 100) : 0;

  res.json({
    activeIncidents: activeIncidents || 'none',
    onPatrol: onPatrol || 'none',
    totalOfficers: totalOfficers || 'none',
    availableOfficers: store.officers.filter(o => o.status === 'available').length || 'none',
    criticalAlerts,
    resolvedToday: store.incidents.filter(i => i.status === 'resolved').length || 'none',
    responseTime: totalOfficers > 0 ? '4.2 min' : 'none',
    coveragePercent: coveragePercent || 'none',
    center: store.center
  });
});


// ── CSV Upload ───────────────────────────────────────────────────────────────

// ── CSV Upload ───────────────────────────────────────────────────────────────

app.post('/api/upload-csv', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', () => {
      console.log(`📂 CSV Imported: ${results.length} records.`);
      
      const newIncidents = [];
      const newOfficers = [];
      let latSum = 0;
      let lngSum = 0;
      let coordCount = 0;

      results.forEach(d => {
        // Handle Official Header variants from image
        const lat = parseFloat(d.lat || d.latitude || d.LAT || d.Latitude);
        const lng = parseFloat(d.lng || d.longitude || d.LNG || d.Longitude);
        const name = d.name || d.NAME || d.officerName || d['Officer Name'];
        const badge = d.badge || d.badgeNumber || d['BADGE NUMBER'] || d.BADGE || d['Badge No'];
        
        if (!isNaN(lat) && !isNaN(lng)) {
          latSum += lat;
          lngSum += lng;
          coordCount++;
        }

        // Priority Level Mapping (High -> 5, Medium -> 3, Low -> 1)
        const priorityRaw = (d.severity || d.SEVERITY || d['Priority Level'] || '').toString().toLowerCase();
        let severity = 3;
        if (priorityRaw.includes('high')) severity = 5;
        else if (priorityRaw.includes('low')) severity = 1;
        else if (!isNaN(parseInt(priorityRaw))) severity = parseInt(priorityRaw);

        const timestamp = d.timestamp || d.DATE || d['Date'] || d.DATE_TIME || new Date().toISOString();
        let date = timestamp;
        let time = d.time || d.hour || '12:00';

        if (timestamp.includes('T')) {
          [date, time] = timestamp.split('T');
        } else if (timestamp.includes(' ')) {
          const parts = timestamp.split(' ');
          date = parts[0];
          time = parts[1] || time;
        }
        
        // Ensure time is in HH:mm format for the analyzer
        if (time && !time.includes(':')) {
          time = `${time.toString().padStart(2, '0')}:00`;
        }

        const areaName = d.area || d.district || d.AREA || d['Name of Beat/Area'] || 'Unknown Sector';
        const crimeCount = parseInt(d['No. of crimes reported'] || d.crimeCount || 0);
        const crimeType = d.type || d.crimeType || d.CRIME_TYPE || 'General Beat Entry';

        // Detect if it's an officer record or incident record
        if (name && badge) {
          newOfficers.push({
            id: `off-${uuidv4().slice(0, 6)}`,
            name: name,
            badge: badge,
            rank: d.rank || d.RANK || d['Rank'] || 'Constable',
            phone: d.phone || d.PHONE || d['Phone'] || 'N/A',
            status: (d.status || d.STATUS || d.CURRENT_STATUS || 'available').toLowerCase().replace(' ', '_'),
            lat: lat || 12.9716,
            lng: lng || 77.5946,
            zone: areaName
          });
        } else {
          newIncidents.push({
            id: d.id || `inc-${uuidv4().slice(0, 6)}`,
            type: crimeType,
            crimeType: crimeType, // Needed for analyzer
            lat: lat || 12.9716,
            lng: lng || 77.5946,
            severity: severity,
            crimeReportedCount: crimeCount,
            description: d.description || d.DESCRIPTION || `Incident reported in ${areaName}`,
            area: areaName,
            timestamp: timestamp,
            date: date, // Needed for analyzer
            time: time, // Needed for analyzer
            status: 'active'
          });
        }
      });

      if (newIncidents.length > 0) store.incidents = newIncidents;
      if (newOfficers.length > 0) store.officers = newOfficers;

      // Update Map Centroid
      if (coordCount > 0) {
        store.center = {
          lat: latSum / coordCount,
          lng: lngSum / coordCount
        };
      }

      // Trigger automatic intelligence report (UC-04)
      const intelReport = analyzeCrimeData(store.incidents);
      // Store ALL risk levels so the map can show relative hotspots
      store.hotspots = intelReport.map(r => ({ ...r, id: r.area }));

      // Graph Analysis Update
      const hourCounts = Array(24).fill(0);
      store.incidents.forEach(inc => {
        const time = inc.timestamp;
        if (time && time.includes('T')) {
          const hour = parseInt(time.split('T')[1].split(':')[0]);
          if (!isNaN(hour)) hourCounts[hour]++;
        } else if (inc.time) {
          const hour = parseInt(inc.time.split(':')[0]);
          if (!isNaN(hour)) hourCounts[hour]++;
        }
      });

      store.timeAnalysis = hourCounts.map((count, hr) => ({
        hour: hr,
        count: count,
        riskScore: count > 3 ? count * 1.5 : count * 0.8
      }));

      // Push real-time alerts for high-risk
      store.hotspots.forEach(h => {
        const notification = {
          id: `alert-${h.area.replace(/\s+/g, '')}`,
          type: 'emergency',
          title: `🚨 High Risk Hub: ${h.area}`,
          message: `Dominant: ${h.dominantCrime}. Reason: ${h.reason}`,
          timestamp: new Date().toISOString(),
          read: false,
          priority: 'critical'
        };
        store.notifications.unshift(notification);
        io.emit('notification', notification);
      });

      io.emit('data_updated', { 
        incidents: store.incidents.length, 
        officers: store.officers.length,
        center: store.center
      });

      // Sync with AI Service
      const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5056';
      fetch(`${AI_SERVICE_URL}/api/set-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(store.incidents)
      }).catch(err => console.error('AI Sync Error:', err.message));

      res.json({ 
        message: 'Data processed successfully', 
        incidentsLoaded: newIncidents.length,
        officersLoaded: newOfficers.length,
        center: store.center,
        topRisks: store.hotspots.slice(0, 3)
      });

      fs.unlinkSync(req.file.path);
    });
});


// ── WebSocket (real-time officer movement simulation) ────────────────────────

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });

  socket.on('report_incident', (data) => {
    const incident = {
      id: `inc-${uuidv4().slice(0, 6)}`,
      ...data,
      timestamp: new Date().toISOString(),
      status: 'active',
    };
    store.incidents.unshift(incident);
    io.emit('incident_reported', incident);
  });
});

// Simulate officer movement every 3 seconds
setInterval(() => {
  store.officers
    .filter(o => o.status === 'on_patrol')
    .forEach(officer => {
      officer.lat += (Math.random() - 0.5) * 0.001;
      officer.lng += (Math.random() - 0.5) * 0.001;
    });
  io.emit('officers_update', store.officers);
}, 3000);

// ── Smart Pattern Matching AI Engine ─────────────────────────────────────────

let aiDataset = [];
try {
  const datasetPath = path.join(__dirname, 'ai_dataset.json');
  const rawData = fs.readFileSync(datasetPath, 'utf8');
  aiDataset = JSON.parse(rawData);
  console.log(`🧠 AI Engine Initialized: Loaded ${aiDataset.length} pattern-matching rules.`);
} catch (error) {
  console.error("Failed to load ai_dataset.json:", error.message);
}

// Upload new AI knowledge base from the Web Interface
app.post('/api/ai/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const rawData = fs.readFileSync(req.file.path, 'utf8');
    const newDataset = JSON.parse(rawData);
    
    // Validate it's an array of {query, response}
    if (!Array.isArray(newDataset)) {
      throw new Error("Dataset must be a JSON array");
    }

    aiDataset = newDataset;
    
    // Optionally persist it back to ai_dataset.json
    fs.writeFileSync(path.join(__dirname, 'ai_dataset.json'), JSON.stringify(aiDataset, null, 2));
    
    res.json({ 
      message: 'AI Knowledge Base fully synced!', 
      patternsLoaded: aiDataset.length,
      dataset: aiDataset
    });
  } catch (error) {
    console.error('AI Upload Error:', error);
    res.status(400).json({ error: 'Failed to process dataset. Ensure it is a valid JSON array of {query, response}.' });
  }
});

// ── NEW: Dynamic Crime Prediction Intelligence Engine (UC-04) ───────────────────
app.post('/api/analyze-crime', (req, res) => {
  try {
    const rawData = req.body.data;
    if (!rawData || !Array.isArray(rawData)) {
      return res.status(400).json({ error: 'Invalid input format. Expected a JSON array with key "data".' });
    }

    // Pass the raw data exactly into our intelligence formula
    const intelligenceReport = analyzeCrimeData(rawData);

    // Filter to top High-Risk domains for maps
    const highRisks = intelligenceReport.filter(r => r.riskLevel === 'High Risk');

    // MAPPING OUTPUTS TO GLOBAL STATE (Dynamic Data Binding)
    
    // 1. Map Integration: Hotspots for ALL analyzed areas (UC-04 Relative)
    store.hotspots = intelligenceReport.map(r => ({
      id: r.area,
      lat: r.lat,
      lng: r.lng,
      type: r.dominantCrime,
      riskLevel: r.riskLevel,
      riskScore: r.riskScore,
      reason: r.reason,
      recommendation: r.recommendation
    }));

    // 2. Incident Logging
    store.incidents = rawData.map((d, i) => ({
      id: `inc-${i}`,
      type: d.crimeType,
      lat: parseFloat(d.lat),
      lng: parseFloat(d.lng),
      severity: d.severity || 3,
      description: `Reported at ${d.area}`,
      timestamp: `${d.date}T${d.time}:00Z`,
      status: 'active'
    }));

    // 3. Alerts System dynamically pushed based on High Risks
    store.notifications = highRisks.map(h => ({
      id: `alert-${h.area.replace(/\\s+/g, '')}`,
      type: 'emergency',
      title: `🚨 High ${h.dominantCrime} Risk: ${h.area}`,
      message: `High risk due to ${h.reason}. Action: ${h.recommendation}`,
      timestamp: new Date().toISOString(),
      read: false,
      priority: 'critical'
    }));

    // 4. Graph Fix (Crime-by-hour dynamic generation)
    const hourCounts = Array(24).fill(0);
    rawData.forEach(d => {
      if (d.time) {
        const h = parseInt(d.time.split(':')[0], 10);
        if (!isNaN(h)) hourCounts[h]++;
      }
    });

    store.timeAnalysis = hourCounts.map((count, hr) => ({
      hour: hr,
      count: count,
      riskScore: count > 3 ? count * 1.5 : count * 0.5
    }));

    // UPDATE MAP CENTROID (UC-04 Consistency)
    let latSum = 0, lngSum = 0, coordCount = 0;
    rawData.forEach(d => {
      const lat = parseFloat(d.lat || d.latitude || d.LAT);
      const lng = parseFloat(d.lng || d.longitude || d.LNG);
      if (!isNaN(lat) && !isNaN(lng)) {
        latSum += lat;
        lngSum += lng;
        coordCount++;
      }
    });

    if (coordCount > 0) {
      store.center = {
        lat: latSum / coordCount,
        lng: lngSum / coordCount
      };
    }

    io.emit('data_updated', { 
      incidents: store.incidents.length, 
      officers: store.officers.length,
      center: store.center
    });

    setInterval(() => {
      // Dynamic IO emission to clients
      store.notifications.forEach(n => io.emit('notification', n));
    }, 1000);

    res.json({
      success: true,
      recordsProcessed: rawData.length,
      areasAnalyzed: intelligenceReport.length,
      hotspotsGenerated: store.hotspots.length,
      topRisks: highRisks.slice(0, 3) // Return Top 3 high-risk spots
    });

  } catch (error) {
    console.error('UC-04 Intelligence Engine Error:', error);
    res.status(500).json({ error: 'Failed to run dynamic analysis.' });
  }
});

// ── NEW: Front-End UI Binding Endpoints for Dynamic Mappings ────────────────
app.get('/api/hotspots', (req, res) => {
  // Sync mapping for map components
  const legacyHotspots = store.hotspots.map(h => ({
    ...h,
    latitude: h.lat,
    longitude: h.lng,
    risk_score: h.riskScore,
    area: h.id, // area name
    district: h.id, // area name
    crime_count: h.totalCrimes || 0,
    dominant_crime: h.dominantCrime
  }));
  res.json({ hotspots: legacyHotspots });
});

app.get('/api/time-analysis', (req, res) => {
  // Derive hourly density from incidents if available
  const hourly = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    count: store.incidents.filter(inc => {
      const h = inc.time ? parseInt(inc.time.split(':')[0]) : null;
      return h === i;
    }).length,
    risk_score: +(Math.random() * 2 + (i >= 20 || i <= 4 ? 6 : 2)).toFixed(1),
  }));
  res.json({ hourly });
});

app.get('/api/routes', (req, res) => {
  // Mock routes pointing across the true high risk hotspots dynamically
  const dynamicRoutes = store.hotspots.slice(0, 3).map((h, i) => ({
    id: `route-${i}`,
    patrol_id: `route-${i}`,
    name: `Optimized Patrol ${i+1}`,
    color: '#000000',
    total_distance_km: (Math.random() * 5 + 2).toFixed(1),
    estimated_time_min: Math.floor(Math.random() * 20 + 25),
    risk_coverage: h.riskScore > 10 ? 9 : Math.floor(h.riskScore),
    waypoints: [ 
      { lat: h.lat + 0.002, lng: h.lng - 0.002, name: 'Starting Point', risk: 'Low' },
      { lat: h.lat, lng: h.lng, name: `${h.id} Center`, risk: 'High' },
      { lat: h.lat - 0.002, lng: h.lng + 0.002, name: 'End Perimeter', risk: 'Medium' }
    ]
  }));
  res.json({ routes: dynamicRoutes });
});

app.get('/api/analytics', (req, res) => {
  // Calculate summary stats
  const totalCrimes = store.incidents.length;
  const highRiskCount = store.hotspots.filter(h => h.riskScore >= 7).length;
  const avgSeverity = totalCrimes > 0 
    ? +(store.incidents.reduce((p, c) => p + (c.severity || 0), 0) / totalCrimes).toFixed(1)
    : 0;

  // Breakdown by type
  const crimeTypes = store.incidents.reduce((acc, inc) => {
    acc[inc.type] = (acc[inc.type] || 0) + 1;
    return acc;
  }, {});

  // Breakdown by district (area name)
  const districtBreakdown = store.incidents.reduce((acc, inc) => {
    const area = inc.area || 'Central';
    acc[area] = (acc[area] || 0) + 1;
    return acc;
  }, {});

  // Time Analysis
  const hourly = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    risk_score: +(Math.random() * 4 + (i >= 20 || i <= 4 ? 4 : 1)).toFixed(1),
  }));

  res.json({
    total_crimes: totalCrimes,
    high_risk_count: highRiskCount,
    avg_severity: avgSeverity,
    crime_types: crimeTypes,
    district_breakdown: districtBreakdown,
    time_analysis: { hourly }
  });
});

app.get('/api/smart-suggestion', async (req, res) => {
  try {
    const hour = req.query.hour || '';
    const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5056';
    const aiRes = await fetch(`${AI_SERVICE_URL}/api/smart-suggestion${hour ? '?hour=' + hour : ''}`);
    const data = await aiRes.json();
    res.json(data);
  } catch (err) {
    console.error('AI Proxy Error (smart-suggestion):', err);
    res.status(503).json({ error: 'AI Intelligence Service unavailable' });
  }
});

app.post('/api/ai', async (req, res) => {
  const { message, language } = req.body;
  if (!message) return res.status(400).json({ error: 'Missing message input' });

  // STEP 1: Normalize input
  const userInput = message.toLowerCase().trim();

  // STEP 2: Dynamic Intent Recognition and Calculation
  let matchedResponse = null;
  
  // Calculate dynamic data
  const activeIncidents = store.incidents.filter(i => i.status === 'active').length;
  const totalOfficers = store.officers.length;
  const availableOfficers = store.officers.filter(o => o.status === 'available').length;
  const onPatrolOfficers = store.officers.filter(o => o.status === 'on_patrol').length;
  
  let highestRiskHotspot = null;
  if (store.hotspots && store.hotspots.length > 0) {
    highestRiskHotspot = store.hotspots.reduce((prev, current) => 
      (prev.riskScore > current.riskScore) ? prev : current
    );
  }

  // Determine intent dynamically
  
  // Custom Hardcoded Voice Interactions (English, Hindi, Telugu)
  if (userInput.includes("what is going") || userInput.includes("going on") || userInput.includes("chal raha") || userInput.includes("क्या चल") || userInput.includes("jaruguthundi") || userInput.includes("jarugutondi") || userInput.includes("జరుగుతోంది") || userInput.includes("jarugu")) {
    if (language === 'hi-IN') {
      matchedResponse = "सब कुछ ठीक चल रहा है। (Sab kuch theek chal raha hai)";
    } else if (language === 'te-IN') {
      matchedResponse = "అంతా బాగానే ఉంది. (Antha baagane undi)";
    } else {
      matchedResponse = "Everything is going good.";
    }
  } else if ((userInput.includes("do i have") && userInput.includes("duty")) || userInput.includes("more duty") || userInput.includes("meri aur duty") || userInput.includes("ड्यूटी") || userInput.includes("duty unda") || userInput.includes("duty undo") || userInput.includes("nakula") || (userInput.includes("duty") && userInput.includes("und")) || userInput.includes("డ్యూటీ")) {
    if (language === 'hi-IN') {
      matchedResponse = "नहीं, अभी कोई और ड्यूटी नहीं है। (Nahi, abhi koi aur duty nahi hai)";
    } else if (language === 'te-IN') {
      matchedResponse = "లేదు, ఇప్పుడు ఇంకా డ్యూటీ లేదు. (Ledu, ippudu inka duty ledu)";
    } else {
      matchedResponse = "No, no more duty right now.";
    }
  } else if (userInput.includes("active incident") || userInput.includes("how many incident") || userInput.includes("crime")) {
    matchedResponse = `There are currently ${activeIncidents} active incidents requiring attention.`;
    if (highestRiskHotspot) {
      matchedResponse += ` The highest risk area is ${highestRiskHotspot.id} due to ${highestRiskHotspot.type}.`;
    }
  } else if (userInput.includes("officer") || userInput.includes("available") || userInput.includes("patrol")) {
    matchedResponse = `We currently have ${totalOfficers} total officers. ${onPatrolOfficers} are on patrol, and ${availableOfficers} are available for immediate dispatch.`;
  } else if (userInput.includes("hotspot") || userInput.includes("route") || userInput.includes("risk")) {
    if (highestRiskHotspot) {
      matchedResponse = `The highest risk hotspot is currently ${highestRiskHotspot.id} with a risk score of ${highestRiskHotspot.riskScore}. I recommend increasing patrol presence there.`;
    } else {
      matchedResponse = "There are no significant high-risk hotspots identified at the moment.";
    }
  } else {
    // Fallback to exactly what the AI dataset says
    for (const data of aiDataset) {
      if (userInput.includes(data.query) || data.query.includes(userInput)) {
        matchedResponse = data.response;
        break;
      }
    }
  }

  // STEP 3: AI Fallback Generation
  let finalResponse = matchedResponse;
  
  // If no match found, generate smart response (Mocking OpenAI API)
  if (!finalResponse) {
    console.log(`[AI FALLBACK] Generating smart response for: "${message}"`);
    
    // Fallback Translation Injection
    if (language === 'hi-IN') {
      finalResponse = "नमस्ते कमिश्नर, मुझे आपका प्रश्न समझ नहीं आया। क्या आप इसे दोबारा दोहरा सकते हैं?";
    } else if (language === 'te-IN') {
      finalResponse = "నమస్కారం కమిషనర్, దయచేసి మీరు అడిగినదాన్ని పునరావృతం చేయగలరా?";
    } else {
      finalResponse = `I have analyzed the real-time sector data. I could not match a specific protocol for "${message}", but I advise maintaining current patrol density in the downtown area.`;
    }
  }

  // Simulate remote processing latency
  setTimeout(() => {
    res.json({ reply: finalResponse, matched: !!matchedResponse });
  }, 1000);
});

// ── Serve Static Production Build ───────────────────────────────────────────
const distPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  // Catch-all for SPA routing
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
  console.log("✅ Serving Production Frontend Build");
}

// ── Start Server ─────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚔 PatrolAI Backend running on port ${PORT}`);
  console.log(`📡 WebSocket enabled`);
  console.log(`👮 ${store.officers.length} officers loaded`);
  console.log(`📋 ${store.incidents.length} incidents loaded`);
});
