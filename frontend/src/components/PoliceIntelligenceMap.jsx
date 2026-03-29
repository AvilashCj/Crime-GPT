import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';

/**
 * PoliceIntelligenceMap Component
 * Optimized for real-time performance. 
 * Prevents map re-initialization lag and flickering.
 */
const PoliceIntelligenceMap = ({ analysisData, baseLocation, officers = [], height = '460px' }) => {
  const containerRef = useRef(null);
  const mapInstance = useRef(null);
  const routingControl = useRef(null);
  const hotspotsLayer = useRef(L.layerGroup());
  const staticRouteLayer = useRef(L.layerGroup());

  // 1. Initialize Map once
  useEffect(() => {
    if (!containerRef.current || mapInstance.current) return;

    mapInstance.current = L.map(containerRef.current, {
      center: baseLocation || [12.9716, 77.5946],
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(mapInstance.current);

    hotspotsLayer.current.addTo(mapInstance.current);
    staticRouteLayer.current.addTo(mapInstance.current);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []); // Run only once on mount

  // 2. Update Data and Routing
  useEffect(() => {
    if (!mapInstance.current || !analysisData) return;

    // A. Clear layers safely
    hotspotsLayer.current.clearLayers();
    staticRouteLayer.current.clearLayers();
    if (routingControl.current) {
      mapInstance.current.removeControl(routingControl.current);
      routingControl.current = null;
    }

    // B. Draw Hotspots and Field Units
    const drawContent = () => {
      // Draw Officers (🚓)
      if (officers && officers.length > 0) {
        officers.forEach(off => {
          const color = off.status === 'on_patrol' ? '#00f2fe' : off.status === 'available' ? '#22c55e' : '#f97316';
          const officerIcon = L.divIcon({
            html: `<div class="officer-marker-tactical" style="background: ${color}; box-shadow: 0 0 10px ${color};">
                    🚓
                    <span class="officer-status-label">${off.status.toUpperCase().replace('_', ' ')}</span>
                  </div>`,
            className: '',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });

          L.marker([off.lat, off.lng], { icon: officerIcon })
            .bindPopup(`<b>👮 Officer ${off.name}</b><br/>Status: ${off.status}`)
            .addTo(hotspotsLayer.current);
        });
      }

      // Draw Hotspots
      analysisData.forEach(area => {
        const isHigh = area.riskLevel === 'High Risk';
        const isMedium = area.riskLevel === 'Medium Risk';
        
        if (isHigh || isMedium) {
          const circle = L.circle([area.lat, area.lng], {
            color: isHigh ? '#ef4444' : '#f97316',
            fillColor: isHigh ? '#f03' : '#fb923c',
            fillOpacity: 0.2,
            weight: 2,
            radius: Math.min(area.riskScore * 80, 1000)
          });

          const popupContent = `
            <div class="tactical-popup">
              <h4 style="color: ${isHigh ? '#ef4444' : '#f97316'}">
                ${isHigh ? '🚨' : '⚠️'} ${area.area}
              </h4>
              <div class="popup-stat"><span>Risk Level:</span><strong>${area.riskLevel}</strong></div>
              <p>PATTERN: ${area.dominantCrime}</p>
              <div class="recommendation-badge" style="border-color: ${isHigh ? '#ef4444' : '#fb923c'}; color: ${isHigh ? '#ef4444' : '#ea580c'}">
                🚓 ${area.recommendation}
              </div>
            </div>
          `;

          circle.bindPopup(popupContent);
          circle.addTo(hotspotsLayer.current);

          if (isHigh) {
            L.circle([area.lat, area.lng], {
              radius: 120,
              color: 'transparent',
              fillColor: '#ef4444',
              fillOpacity: 0.6
            }).addTo(hotspotsLayer.current);
          }
        }
      });
    };

    // C. Logic for Tactical Waypoints
    const updateRouting = () => {
      const highRiskAreas = analysisData.filter(a => a.riskLevel === 'High Risk');
      if (highRiskAreas.length === 0) return;

      // Start from nearest available officer or base
      let startPoint = L.latLng(baseLocation[0], baseLocation[1]);
      if (officers && officers.length > 0) {
        const firstSpot = highRiskAreas[0];
        let minDist = Infinity;
        officers.forEach(off => {
          const dist = L.latLng(off.lat, off.lng).distanceTo(L.latLng(firstSpot.lat, firstSpot.lng));
          if (dist < minDist) {
            minDist = dist;
            startPoint = L.latLng(off.lat, off.lng);
          }
        });
      }

      // TSP (Greedy) Calculation
      let waypoints = [startPoint];
      let currentPos = startPoint;
      let remaining = [...highRiskAreas];

      while (remaining.length > 0) {
        let nearestIdx = 0;
        let minD = Infinity;
        remaining.forEach((spot, idx) => {
          const d = currentPos.distanceTo(L.latLng(spot.lat, spot.lng));
          if (d < minD) { minD = d; nearestIdx = idx; }
        });
        const next = remaining.splice(nearestIdx, 1)[0];
        const nextLL = L.latLng(next.lat, next.lng);
        waypoints.push(nextLL);
        currentPos = nextLL;
      }

      // D. Draw Static Fallback Route (Zero Latency)
      L.polyline(waypoints, {
        color: '#000',
        weight: 3,
        opacity: 0.3,
        dashArray: '8, 8'
      }).addTo(staticRouteLayer.current);

      // E. Initialize Async Intelligence Routing (High Performance)
      routingControl.current = L.Routing.control({
        waypoints,
        routeWhileDragging: false,
        addWaypoints: false,
        draggableWaypoints: false,
        show: false,
        lineOptions: {
          styles: [
            { color: '#000', weight: 12, opacity: 0.2 },
            { color: '#000', weight: 6, opacity: 1 }
          ]
        },
        createMarker: (i, wp) => {
          const isStart = i === 0;
          const isEnd = i === waypoints.length - 1;
          
          if (isStart) {
            return L.marker(wp.latLng, {
              icon: L.divIcon({
                html: '<div class="routing-marker-start">🚓</div>',
                className: '', iconSize: [36, 36], iconAnchor: [18, 18]
              })
            });
          }
          if (isEnd) {
            return L.marker(wp.latLng, {
              icon: L.divIcon({
                html: '<div class="tactical-pulse-container"><div class="tactical-pulse red"></div><div style="font-size:24px;position:relative;z-index:10;">🏃‍♂️</div></div>',
                className: '', iconSize: [40, 40], iconAnchor: [20, 20]
              })
            });
          }
          return L.circleMarker(wp.latLng, { radius: 4, color: '#000', fillColor: '#fff', fillOpacity: 1, weight: 2 });
        }
      }).addTo(mapInstance.current);
    };

    drawContent();
    updateRouting();

  }, [analysisData, officers, baseLocation]);

  return (
    <div className="intelligence-map-wrapper" style={{ height }}>
      <div ref={containerRef} style={{ height: '100%', width: '100%', background: '#f8f9fa' }} />
      <style dangerouslySetInnerHTML={{ __html: `
        .officer-marker-tactical {
          width: 28px; height: 28px; border-radius: 50%;
          border: 2px solid white; display: flex; align-items: center;
          justify-content: center; font-size: 16px; position: relative;
        }
        .officer-status-label {
          position: absolute; top: -16px; left: 50%; transform: translateX(-50%);
          background: #000; color: #fff; padding: 1px 4px; border-radius: 3px;
          font-size: 7px; font-weight: 800; white-space: nowrap; border: 1px solid #fff;
        }
        .tactical-popup { font-family: inherit; font-size: 0.85rem; min-width: 180px; }
        .tactical-popup h4 { margin: 0 0 8px 0; font-weight: 800; text-transform: uppercase; }
        .popup-stat { display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid #eee; }
        .recommendation-badge { background: rgba(0,0,0,0.02); border: 1px dashed; padding: 8px; margin-top: 10px; border-radius: 6px; font-weight: 700; font-size: 0.75rem; }
        .routing-marker-start {
          width: 36px; height: 36px; border-radius: 50%; background: #000;
          border: 2px solid #fff; box-shadow: 0 0 15px rgba(0,0,0,0.3);
          display: flex; align-items: center; justify-content: center; font-size: 20px;
        }
      `}} />
    </div>
  );
};

export default PoliceIntelligenceMap;
