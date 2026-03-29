"""
PatrolAI - Crime Prediction & Patrol Optimization AI Service
Uses K-Means clustering for hotspot detection and time-based risk scoring.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import json
import os
import math
import random

app = Flask(__name__)
CORS(app)

# ── Default crime data (Bangalore-based) ──────────────────────────────────────
DEFAULT_DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'sample-data', 'crime_data.csv')

def load_crime_data(path=None):
    """Load crime data from CSV file."""
    target = path or DEFAULT_DATA_PATH
    if os.path.exists(target):
        df = pd.read_csv(target)
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        return df
    return generate_synthetic_data()

def generate_synthetic_data():
    """Generate synthetic crime data if no CSV exists."""
    np.random.seed(42)
    n = 200
    
    districts = ['Central', 'Koramangala', 'Indiranagar', 'Whitefield', 'Rajajinagar',
                 'JP_Nagar', 'Jayanagar', 'Basavanagudi', 'Malleshwaram', 'BTM_Layout']
    crime_types = ['Theft', 'Assault', 'Burglary', 'Robbery', 'Vandalism', 'Drug_Offense']
    
    # Cluster centers (lat, lng)
    centers = [
        (12.9716, 77.5946), (12.9352, 77.6245), (12.9783, 77.6408),
        (12.9698, 77.7500), (12.9850, 77.5533), (12.9550, 77.6100),
        (12.9250, 77.5897), (12.9600, 77.5700), (12.9900, 77.5400),
        (12.9450, 77.6200)
    ]
    
    data = []
    for i in range(n):
        center = centers[np.random.randint(0, len(centers))]
        lat = center[0] + np.random.normal(0, 0.008)
        lng = center[1] + np.random.normal(0, 0.008)
        hour = int(np.random.choice(range(24), p=_hour_weights()))
        
        data.append({
            'id': i + 1,
            'type': np.random.choice(crime_types),
            'severity': np.random.randint(1, 6),
            'latitude': round(lat, 4),
            'longitude': round(lng, 4),
            'timestamp': f'2025-{np.random.randint(1,4):02d}-{np.random.randint(1,29):02d}T{hour:02d}:{np.random.randint(0,60):02d}:00',
            'day_of_week': ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][np.random.randint(0,7)],
            'hour': hour,
            'district': np.random.choice(districts),
            'description': 'Synthetic crime record'
        })
    
    return pd.DataFrame(data)

def _hour_weights():
    """Crime probability by hour - higher at night."""
    weights = np.array([
        3, 3, 4, 4, 3, 2, 1, 1, 2, 2, 2, 2,
        2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 4
    ], dtype=float)
    return weights / weights.sum()


# ── K-Means Crime Hotspot Detection ──────────────────────────────────────────

def detect_hotspots(df, n_clusters=8):
    """Use K-Means clustering to detect crime hotspots."""
    coords = df[['latitude', 'longitude']].values
    severity = df['severity'].values.reshape(-1, 1)
    
    features = np.hstack([coords, severity * 0.01])
    
    scaler = StandardScaler()
    features_scaled = scaler.fit_transform(features)
    
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    kmeans.fit(features_scaled)
    
    # Get cluster centers in original scale
    centers_scaled = kmeans.cluster_centers_
    centers_original = scaler.inverse_transform(centers_scaled)
    
    hotspots = []
    labels = kmeans.labels_
    
    for i in range(n_clusters):
        cluster_mask = labels == i
        cluster_data = df[cluster_mask]
        
        crime_count = int(cluster_mask.sum())
        avg_severity = float(cluster_data['severity'].mean())
        risk_score = min(round((crime_count / len(df)) * avg_severity * 20, 1), 10)
        
        # Get dominant crime type
        dominant_type = cluster_data['type'].mode().iloc[0] if len(cluster_data) > 0 else 'Unknown'
        
        # Get peak hours
        peak_hours = cluster_data['hour'].mode().tolist()[:3]
        
        hotspots.append({
            'id': i + 1,
            'latitude': round(float(centers_original[i][0]), 4),
            'longitude': round(float(centers_original[i][1]), 4),
            'risk_score': risk_score,
            'crime_count': crime_count,
            'avg_severity': round(avg_severity, 1),
            'dominant_crime': dominant_type,
            'peak_hours': peak_hours,
            'radius': max(300, crime_count * 50),
            'district': cluster_data['district'].mode().iloc[0] if len(cluster_data) > 0 else 'Unknown'
        })
    
    # Sort by risk score
    hotspots.sort(key=lambda x: x['risk_score'], reverse=True)
    return hotspots


# ── Time-based Risk Analysis ─────────────────────────────────────────────────

def time_based_analysis(df):
    """Analyze crime patterns by time."""
    hourly = df.groupby('hour').agg(
        count=('id', 'count'),
        avg_severity=('severity', 'mean')
    ).reset_index()
    
    hourly['risk_score'] = (hourly['count'] / hourly['count'].max() * 5 +
                            hourly['avg_severity'] / 5 * 5).round(1)
    
    daily = df.groupby('day_of_week').agg(
        count=('id', 'count'),
        avg_severity=('severity', 'mean')
    ).reset_index()
    
    daily['risk_score'] = (daily['count'] / daily['count'].max() * 5 +
                           daily['avg_severity'] / 5 * 5).round(1)
    
    return {
        'hourly': hourly.to_dict('records'),
        'daily': daily.to_dict('records')
    }


# ── Patrol Route Optimization ────────────────────────────────────────────────

def optimize_routes(hotspots, num_patrols=4):
    """Generate optimized patrol routes visiting high-risk hotspots."""
    if not hotspots:
        return []
    
    # Sort hotspots by risk for assignment
    sorted_spots = sorted(hotspots, key=lambda x: x['risk_score'], reverse=True)
    
    routes = []
    for p in range(num_patrols):
        # Assign hotspots to patrols round-robin style, prioritizing high risk
        patrol_spots = sorted_spots[p::num_patrols]
        
        if not patrol_spots:
            continue
        
        # Simple nearest-neighbor route optimization
        route_points = []
        remaining = list(patrol_spots)
        current = remaining.pop(0)
        route_points.append(current)
        
        while remaining:
            nearest = min(remaining, key=lambda x: _haversine(
                current['latitude'], current['longitude'],
                x['latitude'], x['longitude']
            ))
            remaining.remove(nearest)
            route_points.append(nearest)
            current = nearest
        
        # Calculate route distance
        total_distance = 0
        for j in range(len(route_points) - 1):
            total_distance += _haversine(
                route_points[j]['latitude'], route_points[j]['longitude'],
                route_points[j+1]['latitude'], route_points[j+1]['longitude']
            )
        
        # Generate intermediate waypoints for smooth routes
        waypoints = []
        for spot in route_points:
            waypoints.append({
                'lat': spot['latitude'],
                'lng': spot['longitude'],
                'risk': spot['risk_score'],
                'name': spot.get('district', f'Zone {spot["id"]}')
            })
        
        max_risk = max(s['risk_score'] for s in route_points)
        
        routes.append({
            'patrol_id': p + 1,
            'name': f'Patrol Unit Alpha-{p + 1}',
            'waypoints': waypoints,
            'total_distance_km': round(total_distance, 2),
            'estimated_time_min': round(total_distance / 30 * 60, 0),  # 30 km/h avg
            'risk_coverage': round(max_risk, 1),
            'status': 'active',
            'color': ['#00f2fe', '#ff6b6b', '#ffd93d', '#6bcb77'][p % 4]
        })
    
    return routes

def _haversine(lat1, lon1, lat2, lon2):
    """Calculate distance between two coordinates in km."""
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi/2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# ── Smart Patrol Suggestion ──────────────────────────────────────────────────

def generate_smart_suggestion(df, current_hour=None):
    """AI-powered smart patrol suggestion based on current conditions."""
    import datetime
    
    if current_hour is None:
        current_hour = datetime.datetime.now().hour
    
    # Filter crimes matching current time window
    time_window = [(current_hour - 2) % 24, (current_hour + 2) % 24]
    if time_window[0] < time_window[1]:
        relevant = df[(df['hour'] >= time_window[0]) & (df['hour'] <= time_window[1])]
    else:
        relevant = df[(df['hour'] >= time_window[0]) | (df['hour'] <= time_window[1])]
    
    if len(relevant) < 5:
        relevant = df
    
    hotspots = detect_hotspots(relevant, n_clusters=5)
    routes = optimize_routes(hotspots, num_patrols=3)
    
    # Risk assessment
    high_risk_zones = [h for h in hotspots if h['risk_score'] >= 6]
    
    suggestion = {
        'timestamp': datetime.datetime.now().isoformat(),
        'current_hour': current_hour,
        'risk_level': 'CRITICAL' if len(high_risk_zones) >= 3 else 'HIGH' if len(high_risk_zones) >= 1 else 'MODERATE',
        'summary': f"Based on historical patterns, {len(high_risk_zones)} zones require immediate attention during hour {current_hour}:00.",
        'hotspots': hotspots,
        'recommended_routes': routes,
        'recommended_actions': [
            f"Deploy additional patrol to {hotspots[0]['district']}" if hotspots else "Maintain current patrol patterns",
            f"Increase vigilance in {hotspots[0]['dominant_crime'].lower()} prone areas",
            f"Peak risk expected between {(current_hour+1)%24}:00 - {(current_hour+3)%24}:00",
            "Coordinate with neighboring district patrols for border coverage"
        ],
        'confidence': round(min(len(relevant) / 20, 1.0) * 100, 1)
    }
    
    return suggestion


# ── API Routes ────────────────────────────────────────────────────────────────

crime_df = load_crime_data()

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'PatrolAI Engine', 'version': '1.0.0'})

@app.route('/api/hotspots', methods=['GET'])
def get_hotspots():
    n_clusters = request.args.get('clusters', 8, type=int)
    hotspots = detect_hotspots(crime_df, n_clusters)
    return jsonify({'hotspots': hotspots, 'total_crimes': len(crime_df)})

@app.route('/api/time-analysis', methods=['GET'])
def get_time_analysis():
    analysis = time_based_analysis(crime_df)
    return jsonify(analysis)

@app.route('/api/routes', methods=['GET'])
def get_routes():
    num_patrols = request.args.get('patrols', 4, type=int)
    hotspots = detect_hotspots(crime_df)
    routes = optimize_routes(hotspots, num_patrols)
    return jsonify({'routes': routes})

@app.route('/api/smart-suggestion', methods=['GET'])
def get_smart_suggestion():
    hour = request.args.get('hour', None, type=int)
    suggestion = generate_smart_suggestion(crime_df, hour)
    return jsonify(suggestion)

@app.route('/api/predict', methods=['POST'])
def predict_risk():
    """Predict risk for a specific location and time."""
    data = request.get_json()
    lat = data.get('latitude', 12.9716)
    lng = data.get('longitude', 77.5946)
    hour = data.get('hour', 12)
    
    # Calculate risk based on proximity to known hotspots
    hotspots = detect_hotspots(crime_df)
    
    risk = 0
    for h in hotspots:
        dist = _haversine(lat, lng, h['latitude'], h['longitude'])
        if dist < 2:  # Within 2km
            risk += h['risk_score'] * (1 - dist/2)
    
    # Time factor
    time_risk = crime_df[crime_df['hour'] == hour]['severity'].mean() if len(crime_df[crime_df['hour'] == hour]) > 0 else 2.5
    
    total_risk = min(round(risk * 0.7 + time_risk * 0.3, 1), 10)
    
    return jsonify({
        'latitude': lat,
        'longitude': lng,
        'hour': hour,
        'risk_score': total_risk,
        'risk_level': 'CRITICAL' if total_risk >= 8 else 'HIGH' if total_risk >= 6 else 'MODERATE' if total_risk >= 4 else 'LOW',
        'nearby_hotspots': len([h for h in hotspots if _haversine(lat, lng, h['latitude'], h['longitude']) < 3])
    })

@app.route('/api/upload-data', methods=['POST'])
def upload_data():
    """Upload new crime dataset."""
    global crime_df
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename.endswith('.csv'):
        crime_df = pd.read_csv(file)
        if 'timestamp' in crime_df.columns:
            crime_df['timestamp'] = pd.to_datetime(crime_df['timestamp'])
        return jsonify({'message': 'Data uploaded successfully', 'records': len(crime_df)})
    
    return jsonify({'error': 'Only CSV files supported'}), 400

@app.route('/api/set-data', methods=['POST'])
def set_data():
    """Set new crime dataset from JSON."""
    global crime_df
    data = request.get_json()
    if not isinstance(data, list):
        return jsonify({'error': 'Invalid format, expected list of objects'}), 400
    
    # Normalize keys to match internal logic (latitude, longitude, type, severity, timestamp)
    normalized = []
    for d in data:
        normalized.append({
            'id': d.get('id', random.randint(1000, 9999)),
            'type': d.get('type', d.get('crimeType', 'Unknown')),
            'severity': int(d.get('severity', 3)),
            'latitude': float(d.get('lat', d.get('latitude', 0))),
            'longitude': float(d.get('lng', d.get('longitude', 0))),
            'timestamp': d.get('timestamp', d.get('date', '')),
            'hour': int(d.get('time', '12:00').split(':')[0]) if 'time' in d else 12,
            'district': d.get('area', d.get('district', 'Unknown'))
        })
    
    crime_df = pd.DataFrame(normalized)
    if 'timestamp' in crime_df.columns and not crime_df['timestamp'].empty:
        crime_df['timestamp'] = pd.to_datetime(crime_df['timestamp'], errors='coerce')
    
    return jsonify({'message': 'AI Engine Data Synced', 'records': len(crime_df)})

@app.route('/api/crimes', methods=['GET'])
def get_crimes():
    """Get crime data with optional filters."""
    district = request.args.get('district')
    crime_type = request.args.get('type')
    
    filtered = crime_df.copy()
    if district:
        filtered = filtered[filtered['district'] == district]
    if crime_type:
        filtered = filtered[filtered['type'] == crime_type]
    
    return jsonify({
        'crimes': filtered.to_dict('records'),
        'total': len(filtered)
    })
@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    """Get comprehensive analytics."""
    type_counts = crime_df['type'].value_counts().to_dict()
    district_counts = crime_df['district'].value_counts().to_dict()
    severity_avg = crime_df.groupby('district')['severity'].mean().to_dict()
    
    return jsonify({
        'crime_types': type_counts,
        'district_breakdown': district_counts,
        'severity_by_district': {k: round(v, 2) for k, v in severity_avg.items()},
        'total_crimes': len(crime_df),
        'avg_severity': round(crime_df['severity'].mean(), 2),
        'high_risk_count': int((crime_df['severity'] >= 4).sum()),
        'time_analysis': time_based_analysis(crime_df)
    })

@app.route('/api/simulation', methods=['POST'])
def run_simulation():
    """Run future scenario simulation."""
    data = request.get_json()
    scenario_hour = data.get('hour', 22)
    extra_patrols = data.get('extra_patrols', 2)
    
    suggestion = generate_smart_suggestion(crime_df, scenario_hour)
    
    # Simulate risk reduction with extra patrols
    for h in suggestion['hotspots']:
        reduction = min(extra_patrols * 0.8, h['risk_score'] * 0.4)
        h['risk_score_with_patrols'] = round(max(h['risk_score'] - reduction, 1), 1)
    
    suggestion['simulation'] = {
        'scenario_hour': scenario_hour,
        'extra_patrols': extra_patrols,
        'avg_risk_reduction': round(sum(
            h['risk_score'] - h.get('risk_score_with_patrols', h['risk_score'])
            for h in suggestion['hotspots']
        ) / max(len(suggestion['hotspots']), 1), 1)
    }
    
    return jsonify(suggestion)


if __name__ == '__main__':
    print("🚔 PatrolAI Engine v1.0.0 - Crime Prediction Service")
    print(f"📊 Loaded {len(crime_df)} crime records")
    app.run(host='0.0.0.0', port=5056, debug=False)
