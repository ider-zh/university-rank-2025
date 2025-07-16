'use client'
import React, { useEffect, useRef, useState, useCallback } from 'react';
import Script from 'next/script';

// 声明 BMapGL 的类型以避免 TypeScript 错误
declare const BMapGL: any;
declare const BMAP_STATUS_SUCCESS: any;

const BaiduMapEmbed: React.FC<{ lat: number; lon: number }> = ({ lat, lon }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);

  useEffect(() => {
    if (!mapContainer.current || typeof BMapGL === 'undefined') {
      return;
    }

    const ggPoint = new BMapGL.Point(lon, lat);
    const convertor = new BMapGL.Convertor();

    convertor.translate([ggPoint], 1, 5, (data: any) => {
      if (data.status === BMAP_STATUS_SUCCESS) {
        const bdPoint = data.points[0];
        map.current = new BMapGL.Map(mapContainer.current!);
        map.current.centerAndZoom(bdPoint, 16);
        map.current.enableScrollWheelZoom(false);
        map.current.addOverlay(new BMapGL.Marker(bdPoint));
      }
    });

    return () => {
      if (map.current) {
        map.current.destroy();
        map.current = null;
      }
    };
  }, [lat, lon]);

  return <div ref={mapContainer} className="w-full h-full" />;
};


// -------------------------------------------------------------------
// 包装组件 (Wrapper) - 已更新
// -------------------------------------------------------------------
const BaiduUniversityMap: React.FC<{ lat: number; lon: number }> = ({ lat, lon }) => {
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const baiduMapAK = "bDippwLGB3vf7hgOZLadOKnV";

  // 1. 定义回调函数，并将其挂载到 window 对象上
  useEffect(() => {
    // 将函数挂载到 window，这样外部脚本就可以调用它
    (window as any).onBaiduMapApiLoad = () => {
      console.log('Baidu Map API loaded successfully.');
      setIsScriptLoaded(true);
    };

    // 组件卸载时清理，防止内存泄漏
    return () => {
      delete (window as any).onBaiduMapApiLoad;
    };
  }, []); // 空依赖数组确保这个 effect 只运行一次


  return (
    <div className="relative w-full h-[500px] rounded-lg bg-gray-100 flex items-center justify-center">
      {/* 2. 在 src 中添加 callback 参数 */}

      <Script
        src={`https://api.map.baidu.com/api?v=2.0&type=webgl&ak=${baiduMapAK}&callback=onBaiduMapApiLoad`}
        // src={`https://api.map.baidu.com/getscript?v=2.0&ak=W8G1VEhRLFbgcE2GUABhWZka`}
        strategy="afterInteractive"
        onError={(e) => {
          console.error("Baidu Map script failed to load:", e);
        }}
      />

      {isScriptLoaded ? (
        <BaiduMapEmbed lat={lat} lon={lon} />
      ) : (
        <div>Loading Map API...</div>
      )}

      <div className="absolute inset-0 z-10 bg-transparent cursor-not-allowed" />
    </div>
  );
};

export default BaiduUniversityMap;