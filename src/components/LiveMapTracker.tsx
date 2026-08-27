import React from 'react';
import { Navigation, MapPin, Truck, CheckCircle2, Clock } from 'lucide-react';

interface LiveMapTrackerProps {
  agreementId: number;
  itemTitle?: string;
  isPickedUp: boolean;
  isDelivered: boolean;
}

/** Delivery progress visual — position is derived from on-chain state, not ambient animation. */
export const LiveMapTracker: React.FC<LiveMapTrackerProps> = ({ isPickedUp, isDelivered }) => {
  const progress = isDelivered ? 100 : isPickedUp ? 55 : 12;

  return (
    <div className="live-map">
      <div className="live-map__header">
        <div className="live-map__title">
          <Navigation size={16} style={{ color: 'var(--text-muted)' }} />
          Delivery progress
        </div>
        <span className="live-map__eta">
          <Clock size={12} /> {isDelivered ? 'Delivered' : isPickedUp ? 'In transit' : 'Awaiting pickup'}
        </span>
      </div>

      <div className="live-map__track">
        <div className="route-track" />
        <div className="route-track__fill" style={{ width: `${progress}%` }} />

        <div className={`map-node map-node--start ${isPickedUp || isDelivered ? 'map-node--active' : ''}`}>
          <span className="map-node__icon">
            <MapPin size={14} />
          </span>
          <span className="map-node__label">Seller</span>
        </div>

        <div className="map-vehicle" style={{ left: `${Math.min(Math.max(progress, 14), 86)}%` }} aria-hidden="true">
          <span className="map-vehicle__badge">
            <Truck size={16} />
          </span>
        </div>

        <div className={`map-node map-node--end ${isDelivered ? 'map-node--active' : ''}`}>
          <span className="map-node__icon">
            <CheckCircle2 size={14} />
          </span>
          <span className="map-node__label">Buyer</span>
        </div>
      </div>

      <div className="live-map__footer">
        <span className="live-map__step">
          <span className={`live-map__dot ${isPickedUp ? 'live-map__dot--done' : ''}`} /> Seller handover
        </span>
        <span className="live-map__step">
          <span className={`live-map__dot ${isPickedUp && !isDelivered ? 'live-map__dot--done' : ''}`} /> In transit
        </span>
        <span className="live-map__step">
          <span className={`live-map__dot ${isDelivered ? 'live-map__dot--done' : ''}`} /> Buyer drop-off
        </span>
      </div>
    </div>
  );
};
