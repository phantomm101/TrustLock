import React, { useState, useEffect } from 'react';
import { Navigation, MapPin, Truck, CheckCircle2, Clock } from 'lucide-react';

interface LiveMapTrackerProps {
  agreementId: number;
  itemTitle?: string;
  isPickedUp: boolean;
  isDelivered: boolean;
}

export const LiveMapTracker: React.FC<LiveMapTrackerProps> = ({
  agreementId,
  itemTitle,
  isPickedUp,
  isDelivered,
}) => {
  const [progress, setProgress] = useState(isDelivered ? 100 : isPickedUp ? 45 : 10);

  useEffect(() => {
    if (isDelivered) {
      setProgress(100);
      return;
    }

    if (!isPickedUp) {
      setProgress(15);
      return;
    }

    // Animate moving vehicle
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return 45; // loop smoothly between 45% and 90% while in transit
        return prev + 2;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isPickedUp, isDelivered]);

  return (
    <div className="live-map-container">
      <div className="live-map-header">
        <div className="map-title-row">
          <Navigation className="text-amber animate-pulse" size={18} />
          <span className="map-title">Live Delivery GPS Tracking</span>
          <span className="live-pill">
            <span className="live-dot"></span> LIVE
          </span>
        </div>
        <span className="map-eta">
          <Clock size={12} /> ETA: {isDelivered ? 'Arrived' : isPickedUp ? 'Approx. 24 mins' : 'Awaiting Pickup'}
        </span>
      </div>

      {/* Map Visual Graphic */}
      <div className="map-visual-box">
        {/* Grid lines styling */}
        <div className="map-grid-overlay"></div>

        {/* Route Line */}
        <div className="route-line-bg"></div>
        <div
          className="route-line-progress"
          style={{ width: `${progress}%` }}
        ></div>

        {/* Origin Pin */}
        <div className={`map-pin-node node-start ${isPickedUp ? 'active' : ''}`}>
          <div className="node-icon-box">
            <MapPin size={14} />
          </div>
          <span className="node-label">Seller Store</span>
        </div>

        {/* Moving Delivery Vehicle Marker */}
        <div
          className="map-vehicle-marker"
          style={{ left: `${Math.min(Math.max(progress, 15), 90)}%` }}
        >
          <div className="vehicle-badge">
            <Truck size={16} />
          </div>
          <div className="vehicle-pulse"></div>
        </div>

        {/* Destination Pin */}
        <div className={`map-pin-node node-end ${isDelivered ? 'active' : ''}`}>
          <div className="node-icon-box">
            <CheckCircle2 size={14} />
          </div>
          <span className="node-label">Buyer Destination</span>
        </div>
      </div>

      <div className="map-status-footer">
        <div className="map-status-step">
          <span className={`step-dot ${isPickedUp ? 'done' : 'pending'}`}></span>
          <span>Seller Handover</span>
        </div>
        <div className="map-status-step">
          <span className={`step-dot ${isPickedUp && !isDelivered ? 'done' : isDelivered ? 'done' : 'pending'}`}></span>
          <span>In Transit Relay</span>
        </div>
        <div className="map-status-step">
          <span className={`step-dot ${isDelivered ? 'done' : 'pending'}`}></span>
          <span>Buyer QR Drop-off</span>
        </div>
      </div>
    </div>
  );
};
