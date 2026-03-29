
/**
 * crimeAnalyzer.js (Frontend Utility)
 * Logic for UC-04: Police Patrol Intelligence System
 */

export function analyzeCrimeData(data) {
  const areas = {};

  // For dynamic data, we'll treat the latest date in the input as "now"
  let latestDate = 0;
  data.forEach(item => {
    const d = new Date(item.date).getTime();
    if (d > latestDate) latestDate = d;
  });

  // Grouping by Area and calculating metrics
  data.forEach(incident => {
    const areaName = incident.area;
    
    if (!areas[areaName]) {
      areas[areaName] = {
        totalCrimes: 0,
        recentCrimes: 0,
        nightCrimes: 0,
        crimeTypes: {},
        timeSlots: { night: 0, day: 0, evening: 0 },
        cctvCount: incident.cctvCount || 0,
        patrolCoverage: incident.patrolCoverage || 'Medium',
        crowdDensity: incident.crowdDensity || 'Low',
        latSum: 0,
        lngSum: 0,
        incidents: []
      };
    }

    const area = areas[areaName];
    area.totalCrimes += 1;
    area.latSum += parseFloat(incident.lat || incident.latitude || 0);
    area.lngSum += parseFloat(incident.lng || incident.longitude || 0);
    area.incidents.push(incident);

    // Recent Crimes (last 7 days window)
    const incidentTime = new Date(incident.date).getTime();
    const daysDifference = (latestDate - incidentTime) / (1000 * 3600 * 24);
    if (daysDifference <= 7) {
      area.recentCrimes += 1;
    }

    // Time-based risk factors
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

    const cType = incident.crimeType || "Unknown";
    area.crimeTypes[cType] = (area.crimeTypes[cType] || 0) + 1;
  });

  // Risk formulation and intelligence classification
  const results = Object.keys(areas).map(areaName => {
    const area = areas[areaName];

    // Factor Penalties
    const lowCctvPenalty = area.cctvCount < 2 ? 1 : 0;
    const lowPatrolPenalty = (area.patrolCoverage.toLowerCase() === 'low') ? 1 : 0;
    const highCrowdPenalty = (area.crowdDensity.toLowerCase() === 'high') ? 1 : 0;

    // SCORING FORMULA (UC-04 Standard)
    const riskScore = 
      (area.totalCrimes * 2) + 
      (area.recentCrimes * 3) + 
      (area.nightCrimes * 2) + 
      (lowCctvPenalty * 2) + 
      (lowPatrolPenalty * 3) + 
      (highCrowdPenalty * 2);

    let riskLevel = "Low Risk";
    if (riskScore >= 6 && riskScore <= 12) riskLevel = "Medium Risk";
    else if (riskScore > 12) riskLevel = "High Risk";

    // Dominant crime detection
    let dominantCrime = "None";
    let maxCrimeCount = 0;
    for (const [type, count] of Object.entries(area.crimeTypes)) {
      if (count > maxCrimeCount) {
        maxCrimeCount = count;
        dominantCrime = type;
      }
    }

    // Intelligence Rationale
    let reasonBase = [];
    if (area.recentCrimes > 0) reasonBase.push("High localized recent activity");
    if (lowPatrolPenalty) reasonBase.push("Insufficient patrol presence");
    if (area.nightCrimes > 0) reasonBase.push("Unsafe night frequency");
    if (highCrowdPenalty) reasonBase.push("Risk magnified by high crowd density");
    
    const reason = reasonBase.length > 0 
      ? reasonBase.join(", ") 
      : "Standard baseline activities";

    // Strategic Recommendations
    let recommendation = "Standard monitoring";
    if (riskLevel === "High Risk") {
      recommendation = "URGENT Deployment: Increase patrols, monitor real-time, deploy static officers.";
    } else if (riskLevel === "Medium Risk") {
      recommendation = "Proactive measure: Increase surveillance coverage.";
    }

    return {
      area: areaName,
      lat: area.latSum / area.totalCrimes,
      lng: area.lngSum / area.totalCrimes,
      totalCrimes: area.totalCrimes,
      riskScore: riskScore,
      riskLevel: riskLevel,
      dominantCrime: dominantCrime,
      reason: reason,
      recommendation: recommendation
    };
  });

  // Secondary Sort: Prioritize High Risk on Top
  results.sort((a, b) => b.riskScore - a.riskScore);

  return results;
}
