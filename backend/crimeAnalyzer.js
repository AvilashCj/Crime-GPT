// crimeAnalyzer.js
// Rule-based Intelligent Crime Prediction and Intelligence Engine (UC-04)

/**
 * Analyzes structured police data to produce real-time risk analysis.
 * @param {Array} data - Array of crime/environmental parameters.
 * @returns {Array} List of analyzed areas with risk scores and recommendations.
 */
function analyzeCrimeData(data) {
  const areas = {};

  // Get current date to compute "recent" (last 7 days)
  // For static demo data we will use the most recent date in the dataset as "today"
  let latestDate = 0;
  data.forEach(item => {
    const d = new Date(item.date).getTime();
    if (d > latestDate) latestDate = d;
  });

  // 1. Data Processing - Group by Area
  data.forEach(incident => {
    const areaName = incident.area;
    
    if (!areas[areaName]) {
      areas[areaName] = {
        totalCrimes: 0,
        recentCrimes: 0,
        nightCrimes: 0,
        crimeTypes: {},
        timeSlots: { night: 0, day: 0, evening: 0 },
        cctvCount: 0,
        patrolCoverage: 'Medium', // default
        crowdDensity: 'Low',     // default
        latSum: 0,
        lngSum: 0,
        incidents: [],
        crimesFromOfficialData: 0,
        maxSeverity: 0
      };
    }

    const area = areas[areaName];
    area.totalCrimes += 1;
    area.latSum += parseFloat(incident.lat || 0);
    area.lngSum += parseFloat(incident.lng || 0);
    area.incidents.push(incident);
    area.crimesFromOfficialData += (incident.crimeReportedCount || 0);
    if (incident.severity > area.maxSeverity) area.maxSeverity = incident.severity;

    // Track static environmental factors (assuming they are consistent per area)
    if (incident.cctvCount !== undefined) area.cctvCount = incident.cctvCount;
    if (incident.patrolCoverage) area.patrolCoverage = incident.patrolCoverage;
    if (incident.crowdDensity) area.crowdDensity = incident.crowdDensity;

    // Recent Crimes (last 7 days)
    const incidentTime = new Date(incident.date).getTime();
    const daysDifference = (latestDate - incidentTime) / (1000 * 3600 * 24);
    if (daysDifference <= 7) {
      area.recentCrimes += 1;
    }

    // Night Crimes (6 PM – 5 AM)
    if (incident.time) {
      const splitTime = incident.time.split(':');
      const hour = parseInt(splitTime[0], 10);
      
      if (hour >= 18 || hour < 5) {
        area.nightCrimes += 1;
        area.timeSlots.night += 1;
      } else if (hour >= 12 && hour < 18) {
        area.timeSlots.evening += 1;
      } else {
        area.timeSlots.day += 1;
      }
    }

    // Repeated Crime Types Tracking
    const cType = incident.crimeType || "Unknown";
    area.crimeTypes[cType] = (area.crimeTypes[cType] || 0) + 1;
  });

  // 2. Risk Score Formulation & Classification
  const results = Object.keys(areas).map(areaName => {
    const area = areas[areaName];

    // Environmental Risk Factor Penalties
    const lowCctvPenalty = area.cctvCount < 2 ? 1 : 0;
    const lowPatrolPenalty = (area.patrolCoverage.toLowerCase() === 'low') ? 1 : 0;
    const highCrowdPenalty = (area.crowdDensity.toLowerCase() === 'high') ? 1 : 0;

    // 3. Risk Score Formula (Enhanced for Official Data)
    const riskScore = 
      (area.totalCrimes * 1.5) + 
      (area.crimesFromOfficialData * 2.5) + // Give high weight to the official count
      (area.recentCrimes * 2) + 
      (area.nightCrimes * 1.5) + 
      (area.maxSeverity * 2) + // Heavily weight the highest priority levels
      (lowCctvPenalty * 1) + 
      (lowPatrolPenalty * 2) + 
      (highCrowdPenalty * 1.5);

    // 4. Risk Classification
    let riskLevel = "Low Risk";
    if (riskScore >= 6 && riskScore <= 12) riskLevel = "Medium Risk";
    else if (riskScore > 12) riskLevel = "High Risk";

    // Detect Dominant Crime Type
    let dominantCrime = "None";
    let maxCrimeCount = 0;
    for (const [type, count] of Object.entries(area.crimeTypes)) {
      if (count > maxCrimeCount) {
        maxCrimeCount = count;
        dominantCrime = type;
      }
    }

    // Detect Peak Time
    let peakTime = "Day";
    if (area.timeSlots.night > area.timeSlots.day && area.timeSlots.night > area.timeSlots.evening) peakTime = "Night";
    else if (area.timeSlots.evening > area.timeSlots.day) peakTime = "Evening";

    // 5. Intelligent Output Formatting
    let reasonBase = [];
    if (area.recentCrimes > 0) reasonBase.push("High recent localized crimes");
    if (lowPatrolPenalty) reasonBase.push("Insufficient patrol presence");
    if (area.nightCrimes > 0) reasonBase.push("Frequent night incidents");
    if (highCrowdPenalty) reasonBase.push("Elevated crowd densities bridging risks");
    
    const reason = reasonBase.length > 0 
      ? reasonBase.join(", ") 
      : "Standard baseline activities";

    // 6. Recommendation Engine
    let recommendation = "Normal monitoring sufficient";
    if (riskLevel === "High Risk") {
      recommendation = "Increase patrol, deploy officers, monitor continuously";
    } else if (riskLevel === "Medium Risk") {
      recommendation = "Increase surveillance and periodic patrol";
    }

    return {
      area: areaName,
      lat: area.latSum / area.totalCrimes,
      lng: area.lngSum / area.totalCrimes,
      totalCrimes: area.totalCrimes,
      riskScore: riskScore,
      riskLevel: riskLevel,
      peakTime: peakTime,
      dominantCrime: dominantCrime,
      reason: reason,
      recommendation: recommendation
    };
  });

  // 8. Advanced Features - Sort by High Risk (Identify top 3 areas via array ranking)
  results.sort((a, b) => b.riskScore - a.riskScore);

  return results;
}

module.exports = { analyzeCrimeData };
