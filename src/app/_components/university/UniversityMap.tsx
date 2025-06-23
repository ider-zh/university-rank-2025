
'use client'
import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Input } from '~/components/ui/input';
import { Button } from '~/components/ui/button';

interface Props {
  lat: number;
  lon: number;
}

const UniversityMap: React.FC<Props> = ({ lat, lon }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [token, setToken] = useState('pk.eyJ1IjoiaWRlciIsImEiOiJjbWJ4dmRtYmUxZm5mMmxwdWk2bnU3cGlqIn0.aaGy26ejCaacQ8bjmawHcg');
  const [isTokenSet, setIsTokenSet] = useState(true);

  useEffect(() => {
    if (!isTokenSet || !mapContainer.current) return;

    mapboxgl.accessToken = token;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [lon, lat],
      zoom: 12
    });

    // Disable scroll zoom to allow page scrolling
    map.current.scrollZoom.disable();

    new mapboxgl.Marker()
      .setLngLat([lon, lat])
      .addTo(map.current);

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    return () => {
      map.current?.remove();
    };
  }, [isTokenSet, lat, lon, token]);

  const handleSetToken = () => {
    if (token) {
      setIsTokenSet(true);
    }
  };

  if (!isTokenSet) {
    return (
      <div>
        <p className="text-sm text-muted-foreground mb-4">
          要显示位置图，请输入您的 Mapbox 公共访问令牌。
          您可以从 <a href="https://account.mapbox.com/access-tokens/" target="_blank" rel="noopener noreferrer" className="text-primary underline">mapbox.com</a> 免费获取。
        </p>
        <div className="flex w-full items-center space-x-2">
          <Input
            type="text"
            placeholder="pk.ey..."
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <Button type="button" onClick={handleSetToken}>显示地图</Button>
        </div>
      </div>
    );
  }

  return <div ref={mapContainer} className="w-full h-[500px] rounded-lg" />;
};

export default UniversityMap;
