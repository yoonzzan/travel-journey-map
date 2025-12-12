import React, { useEffect, useRef, useMemo, useState } from 'react';
import * as d3 from 'd3-geo';
import { zoom as d3Zoom, zoomIdentity } from 'd3-zoom';
import { select as d3Select } from 'd3-selection';
import 'd3-transition'; // Import to enable transitions on selections
import { forceSimulation, forceCollide, forceX, forceY } from 'd3-force';
import { GeocodedCity, StayType } from '../types';
import { Plane, Train, Bus, Ship, Footprints, Download, Minimize2, Compass, Crosshair, Globe } from 'lucide-react';

// GeoJSON Data URL (Lightweight World Map)
// GeoJSON Data URL (Lightweight World Map)
const WORLD_GEOJSON_URL = 'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson';

interface SchematicMapProps {
  data: GeocodedCity[];
}

// --- Design System ---
const COLORS = {
  SEA_BG: '#D5EBE1', // Vintage Sea
  LAND_BG: '#F4F1EA', // Vintage Paper Land
  LAND_STROKE: '#D1C7B7', // Subtle Border

  AIR: '#228BE6',
  TRAIN: '#343A40',
  BUS: '#40C057',
  SHIP: '#7048E8', // Purple
  WALK: '#FD7E14',

  TEXT_MAIN: '#212529',
  TEXT_SUB: '#495057',
  TEXT_HALO: 'rgba(255, 255, 255, 0.9)',

  BADGE_IN_BG: '#DBE4FF',
  BADGE_IN_TEXT: '#364FC7',
  BADGE_OUT_BG: '#FFE3E3',
  BADGE_OUT_TEXT: '#C92A2A',
  BADGE_BOTH_BG: '#F3D9FA',
  BADGE_BOTH_TEXT: '#862E9C',
};

const COUNTRY_NAMES_KO: { [key: string]: string } = {
  "South Korea": "대한민국",
  "North Korea": "북한",
  "Japan": "일본",
  "China": "중국",
  "United States": "미국",
  "United Kingdom": "영국",
  "France": "프랑스",
  "Germany": "독일",
  "Italy": "이탈리아",
  "Spain": "스페인",
  "Portugal": "포르투갈",
  "Switzerland": "스위스",
  "Austria": "오스트리아",
  "Netherlands": "네덜란드",
  "Belgium": "벨기에",
  "Czech Republic": "체코",
  "Hungary": "헝가리",
  "Poland": "폴란드",
  "Denmark": "덴마크",
  "Sweden": "스웨덴",
  "Norway": "노르웨이",
  "Finland": "핀란드",
  "Russia": "러시아",
  "Turkey": "튀르키예",
  "Greece": "그리스",
  "Ireland": "아일랜드",
  "Iceland": "아이슬란드",
  "Canada": "캐나다",
  "Australia": "호주",
  "New Zealand": "뉴질랜드",
  "Brazil": "브라질",
  "Argentina": "아르헨티나",
  "Mexico": "멕시코",
  "India": "인도",
  "Thailand": "태국",
  "Vietnam": "베트남",
  "Indonesia": "인도네시아",
  "Malaysia": "말레이시아",
  "Singapore": "싱가포르",
  "Philippines": "필리핀",
  "Taiwan": "대만",
  "Hong Kong": "홍콩",
  "Egypt": "이집트",
  "South Africa": "남아공",
  "Saudi Arabia": "사우디아라비아",
  "United Arab Emirates": "UAE",
  "Israel": "이스라엘",
  "Ukraine": "우크라이나",
  "Romania": "루마니아",
  "Bulgaria": "불가리아",
  "Croatia": "크로아티아",
  "Slovenia": "슬로베니아",
  "Slovakia": "슬로바키아",
  "Serbia": "세르비아",
  "Bosnia and Herz.": "보스니아",
  "Montenegro": "몬테네그로",
  "Albania": "알바니아",
  "Macedonia": "마케도니아",
  "Luxembourg": "룩셈부르크",
  "Monaco": "모나코",
};

const REFERENCE_POINTS = [
  { name: "서울", lat: 37.5665, lng: 126.9780 },
  { name: "런던", lat: 51.5074, lng: -0.1278 },
  { name: "뉴욕", lat: 40.7128, lng: -74.0060 },
  { name: "시드니", lat: -33.8688, lng: 151.2093 },
  { name: "케이프타운", lat: -33.9249, lng: 18.4241 },
  { name: "브라질리아", lat: -15.7975, lng: -47.8919 },
  { name: "카이로", lat: 30.0444, lng: 31.2357 },
  { name: "도쿄", lat: 35.6762, lng: 139.6503 },
];

const SchematicMap: React.FC<SchematicMapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomBehaviorRef = useRef<any>(null); // Store zoom behavior
  const [geoJson, setGeoJson] = useState<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [transform, setTransform] = useState(zoomIdentity);
  const [isMiniMapOpen, setIsMiniMapOpen] = useState(true);
  const [isDebugMode, setIsDebugMode] = useState(false);

  // 1. Load GeoJSON Data
  useEffect(() => {
    fetch(WORLD_GEOJSON_URL)
      .then(res => res.json())
      .then(data => setGeoJson(data))
      .catch(err => console.error("Failed to load map data:", err));
  }, []);

  // 2. Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 3. Setup D3 Zoom
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3Select(svgRef.current);

    const zoomBehavior = d3Zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 200]) // Increased max zoom
      .on('zoom', (event) => {
        setTransform(event.transform);
      });

    zoomBehaviorRef.current = zoomBehavior; // Save for reset
    svg.call(zoomBehavior);
  }, []);

  // 4. Projection & Path Generator
  const { projection, pathGenerator } = useMemo(() => {
    const proj = d3.geoMercator()
      .scale(dimensions.width / 6.5)
      .translate([dimensions.width / 2, dimensions.height / 1.5]);

    const pathGen = d3.geoPath().projection(proj);
    return { projection: proj, pathGenerator: pathGen };
  }, [dimensions]);

  // Helper for MiniMap Viewport
  const minimapProjection = useMemo(() => {
    return d3.geoMercator()
      .scale(800 / 6.5)
      .translate([800 / 2, 600 / 1.5]);
  }, []);

  const minimapPath = useMemo(() => d3.geoPath().projection(minimapProjection), [minimapProjection]);

  // Calculate Viewport Rect for MiniMap
  const viewportRect = useMemo(() => {
    if (!dimensions.width || !projection) return null;

    const screenCorners = [
      [0, 0],
      [dimensions.width, 0],
      [dimensions.width, dimensions.height],
      [0, dimensions.height]
    ];

    const transformedCorners = screenCorners.map(([sx, sy]) => {
      const x = (sx - transform.x) / transform.k;
      const y = (sy - transform.y) / transform.k;
      return [x, y];
    });

    const worldCorners = transformedCorners.map(([px, py]) => projection.invert?.([px, py]));
    const minimapProjectedCorners = worldCorners.map(wc => wc ? minimapProjection(wc) : null);
    const validCorners = minimapProjectedCorners.filter(Boolean) as [number, number][];

    if (validCorners.length === 0) return null;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    validCorners.forEach(([x, y]) => {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }, [transform, dimensions, projection, minimapProjection]);

  // Graticule for Debug
  const graticule = useMemo(() => {
    return d3.geoGraticule10();
  }, []);

  // 5. Calculate Initial Auto-Fit Transform
  const initialTransform = useMemo(() => {
    if (data.length === 0 || !dimensions.width) return { k: 1, x: 0, y: 0 };

    const validPoints = data.filter(p => p.coordinates.lat !== 0 || p.coordinates.lng !== 0);
    if (validPoints.length === 0) return { k: 1, x: 0, y: 0 };

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    validPoints.forEach(city => {
      const [x, y] = projection([city.coordinates.lng, city.coordinates.lat]) || [0, 0];
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    });

    const dx = maxX - minX;
    const dy = maxY - minY;
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    const padding = 80; // Increased padding for better context

    let scale = 1;
    if (dx < 1 && dy < 1) { // Very close points or single point
      scale = 50;
    } else {
      scale = Math.min(
        (dimensions.width - padding * 2) / dx,
        (dimensions.height - padding * 2) / dy
      );
      scale = Math.max(1, Math.min(scale, 50)); // Cap max scale at 50
    }

    const x = dimensions.width / 2 - midX * scale;
    const y = dimensions.height / 2 - midY * scale;

    return { k: scale, x, y };
  }, [data, dimensions, projection]);

  // 6. Apply Zoom on Data Change
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3Select(svgRef.current);
    const zoomBehavior = d3Zoom<SVGSVGElement, unknown>();

    // Apply the calculated transform
    svg.call(
      zoomBehavior.transform,
      zoomIdentity.translate(initialTransform.x, initialTransform.y).scale(initialTransform.k)
    );
    setTransform(zoomIdentity.translate(initialTransform.x, initialTransform.y).scale(initialTransform.k));
  }, [initialTransform]);

  // Helper to calculate text width (Base pixels)
  const getEstimatedTextWidth = (text: string) => {
    let width = 0;
    const baseFontSize = 12;
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i);
      if (charCode >= 0xAC00 && charCode <= 0xD7A3) { // Korean
        width += baseFontSize;
      } else {
        width += baseFontSize * 0.6;
      }
    }
    return width;
  };

  // 7. Process Nodes & Links for Rendering (with Collision Detection)
  const { nodes, links } = useMemo(() => {
    // 1. Deduplicate Nodes & Analyze Status
    const uniqueNodesMap = new Map<string, any>();

    data.forEach(city => {
      const key = `${city.coordinates.lat},${city.coordinates.lng}`;
      const [x, y] = projection([city.coordinates.lng, city.coordinates.lat]) || [0, 0];

      const existing = uniqueNodesMap.get(key);

      // Determine Badge Type
      let currentBadgeType = 'STAY';
      if (city.isStay === StayType.IN) currentBadgeType = 'IN';
      else if (city.isStay === StayType.OUT) currentBadgeType = 'OUT';

      if (existing) {
        // Merge Badge Status
        if (
          (existing.badgeType === 'IN' && currentBadgeType === 'OUT') ||
          (existing.badgeType === 'OUT' && currentBadgeType === 'IN') ||
          existing.badgeType === 'IN/OUT'
        ) {
          existing.badgeType = 'IN/OUT';
        } else if (existing.badgeType === 'STAY' && currentBadgeType !== 'STAY') {
          existing.badgeType = currentBadgeType;
        }
      } else {
        uniqueNodesMap.set(key, {
          ...city,
          x, y,
          ox: x, oy: y,
          badgeType: currentBadgeType
        });
      }
    });

    const uniqueNodes = Array.from(uniqueNodesMap.values());

    // 2. Calculate Centroid & Winding Order
    let centroidX = 0, centroidY = 0;
    let signedArea = 0;
    const validNodes = uniqueNodes.filter(n => n.ox !== 0 || n.oy !== 0);

    if (validNodes.length > 0) {
      // Calculate Centroid (for Label Positioning)
      validNodes.forEach(n => {
        centroidX += n.ox;
        centroidY += n.oy;
      });
      centroidX /= validNodes.length;
      centroidY /= validNodes.length;

      // Calculate Winding Order (for Curve Direction)
      if (validNodes.length > 2) {
        for (let i = 0; i < validNodes.length; i++) {
          const p1 = validNodes[i];
          const p2 = validNodes[(i + 1) % validNodes.length];
          signedArea += (p2.ox - p1.ox) * (p2.oy + p1.oy);
        }
      }
    }
    const isClockwise = signedArea > 0; // In SVG coords (Y down), Area > 0 is usually CW

    // 3. Pre-calculate Links (Paths & Midpoints)
    const tempLinks: any[] = [];
    for (let i = 0; i < data.length - 1; i++) {
      const sourceCity = data[i];
      const targetCity = data[i + 1];

      const [sx, sy] = projection([sourceCity.coordinates.lng, sourceCity.coordinates.lat]) || [0, 0];
      const [tx, ty] = projection([targetCity.coordinates.lng, targetCity.coordinates.lat]) || [0, 0];

      const dx = tx - sx;
      const dy = ty - sy;
      const dr = Math.sqrt(dx * dx + dy * dy);

      if (dr < 0.1) continue;

      // Calculate Normal Vector (Perpendicular to path)
      // Standard Normal: (-dy, dx)
      let normX = -dy / dr;
      let normY = dx / dr;

      // Apply Winding Logic:
      // We want the curve to bow "outwards" from the polygon center.
      if (!isClockwise) {
        normX = -normX;
        normY = -normY;
      }

      // 1. Base Curvature: Very slight curve by default (almost straight)
      const offset = dr * 0.05;

      // Calculate Control Point
      const cpX = (sx + tx) / 2 + normX * offset;
      const cpY = (sy + ty) / 2 + normY * offset;

      // Calculate Midpoint (for label positioning)
      const curveMidX = (sx + tx) / 2 + normX * offset * 0.5;
      const curveMidY = (sy + ty) / 2 + normY * offset * 0.5;

      tempLinks.push({
        path: `M${sx},${sy} Q${cpX},${cpY} ${tx},${ty}`,
        sx, sy, tx, ty, cpX, cpY,
        midX: curveMidX,
        midY: curveMidY,
        type: targetCity.transport,
        duration: targetCity.duration,
        originalIndex: i
      });
    }

    // 4. Unified Force Simulation (Cities + Duration Labels + Markers)

    // A. Ghost Marker Nodes (Fixed Obstacles)
    const simMarkerNodes = uniqueNodes.map(d => ({
      ...d,
      simType: 'MARKER',
      fx: d.ox,
      fy: d.oy,
      radius: 10 / initialTransform.k // Reduced radius for tighter orbit
    }));

    // B. City Label Nodes (Mobile, attracted to marker)
    const simCityNodes = uniqueNodes.map(d => ({
      ...d,
      simType: 'CITY',
      x: d.ox,
      y: d.oy - (25 / initialTransform.k), // Start slightly closer
      radius: 25 / initialTransform.k // Reduced radius
    }));

    // C. Link Duration Nodes
    const simLinkNodes = tempLinks.map((d, i) => {
      // 1. Calculate outward direction from map center
      const dx = d.midX - centroidX;
      const dy = d.midY - centroidY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const normX = dist > 0 ? dx / dist : 0;
      const normY = dist > 0 ? dy / dist : 0;

      // 2. Initial Position Hint: Start significantly outwards (e.g. 50px)
      // This ensures that if they encounter an obstacle while being pulled in,
      // they will hit it from the "outside" and stay there.
      const startNudge = 50 / initialTransform.k;

      const width = getEstimatedTextWidth(d.duration || '');

      return {
        ...d,
        ox: d.midX, // Target: Exact center of line
        oy: d.midY, // Target: Exact center of line
        x: d.midX + normX * startNudge, // Start position: Outwards
        y: d.midY + normY * startNudge, // Start position: Outwards
        simType: 'LINK',
        id: i,
        radius: (width / 2 + 5) / initialTransform.k
      };
    });

    const allSimNodes = [...simMarkerNodes, ...simCityNodes, ...simLinkNodes];

    const simulation = forceSimulation(allSimNodes as any)
      .force("x", forceX((d: any) => d.ox).strength((d: any) => d.simType === 'CITY' ? 0.3 : 0.1))
      .force("y", forceY((d: any) => d.oy).strength((d: any) => d.simType === 'CITY' ? 0.3 : 0.1))
      .force("collide", forceCollide((d: any) => d.radius).strength(1.0))
      .stop();

    // Run simulation
    for (let i = 0; i < 300; ++i) simulation.tick();

    // 5. Separate Results
    const processedNodes = allSimNodes
      .filter((d: any) => d.simType === 'CITY')
      .map((d: any) => ({
        ...d,
        labelX: d.x,
        labelY: d.y
      }));

    const processedLinks = tempLinks.map((link, i) => {
      // Find the corresponding simulated node for this link
      const simNode = allSimNodes.find((d: any) => d.simType === 'LINK' && d.id === i);
      return {
        ...link,
        labelX: simNode ? simNode.x : link.midX,
        labelY: simNode ? simNode.y : link.midY
      };
    });

    return { nodes: processedNodes, links: processedLinks };
  }, [data, projection, initialTransform]);

  // 7. Image Download Handler
  const handleDownload = () => {
    if (!svgRef.current) return;

    const scale = 2;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = dimensions.width * scale;
    canvas.height = dimensions.height * scale;

    // 1. Draw Background
    ctx.fillStyle = COLORS.SEA_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Draw Main Map
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      // 3. Draw Minimap (if open)
      const drawMinimap = (callback: () => void) => {
        if (isMiniMapOpen) {
          const minimapSvg = document.getElementById('minimap-svg');
          if (minimapSvg) {
            const minimapData = new XMLSerializer().serializeToString(minimapSvg);
            const minimapImg = new Image();
            const minimapBlob = new Blob([minimapData], { type: "image/svg+xml;charset=utf-8" });
            const minimapUrl = URL.createObjectURL(minimapBlob);

            minimapImg.onload = () => {
              const mmWidth = 256; // w-64
              const mmHeight = 128; // h-32
              const mmX = 16;
              const mmY = dimensions.height - mmHeight - 16;

              // Border & Background
              ctx.fillStyle = 'white';
              ctx.fillRect(mmX - 4, mmY - 4, mmWidth + 8, mmHeight + 8);
              ctx.fillStyle = COLORS.SEA_BG;
              ctx.fillRect(mmX, mmY, mmWidth, mmHeight);

              ctx.drawImage(minimapImg, mmX, mmY, mmWidth, mmHeight);

              // "WORLD VIEW" Label
              ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
              ctx.fillRect(mmX + mmWidth - 60, mmY + mmHeight - 16, 56, 12);
              ctx.fillStyle = '#64748b';
              ctx.font = 'bold 8px sans-serif';
              ctx.fillText('WORLD VIEW', mmX + mmWidth - 56, mmY + mmHeight - 7);

              URL.revokeObjectURL(minimapUrl);
              callback();
            };
            minimapImg.src = minimapUrl;
          } else {
            callback();
          }
        } else {
          callback();
        }
      };

      // 4. Draw Legend & Save
      drawMinimap(() => {
        const lgWidth = 160;
        const lgHeight = 140;
        const lgX = dimensions.width - lgWidth - 16;
        const lgY = dimensions.height - lgHeight - 16;

        // Legend Background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(lgX, lgY, lgWidth, lgHeight);

        // Border
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.strokeRect(lgX, lgY, lgWidth, lgHeight);

        // Title
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('이동수단 범례', lgX + 16, lgY + 20);

        // Items
        const items = [
          { label: '항공 (Air)', color: COLORS.AIR, type: 'AIR' },
          { label: '기차 (Train)', color: COLORS.TRAIN, type: 'TRAIN' },
          { label: '버스 (Bus)', color: COLORS.BUS, type: 'BUS' },
          { label: '선박 (Ship)', color: COLORS.SHIP, type: 'SHIP' },
          { label: '도보 (Walk)', color: COLORS.WALK, type: 'WALK' },
        ];

        let itemY = lgY + 40;
        items.forEach(item => {
          // Line
          ctx.beginPath();
          ctx.moveTo(lgX + 16, itemY);
          ctx.lineTo(lgX + 48, itemY);

          ctx.strokeStyle = item.color;
          ctx.lineWidth = 2;
          ctx.setLineDash([]);

          if (item.type === 'AIR') {
            ctx.setLineDash([4, 4]);
          } else if (item.type === 'SHIP') {
            ctx.setLineDash([0.1, 6]);
            ctx.lineCap = 'round';
            ctx.lineWidth = 3;
          } else if (item.type === 'WALK') {
            ctx.setLineDash([1, 3]);
            ctx.lineCap = 'round';
          } else if (item.type === 'TRAIN') {
            // Rail track base
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 4;
            ctx.stroke();
            // Rail track dash
            ctx.beginPath();
            ctx.moveTo(lgX + 16, itemY);
            ctx.lineTo(lgX + 48, itemY);
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
          }

          ctx.stroke();

          // Reset
          ctx.setLineDash([]);
          ctx.lineCap = 'butt';

          // Text
          ctx.fillStyle = '#475569';
          ctx.font = '12px sans-serif';
          ctx.fillText(item.label, lgX + 60, itemY + 4);

          itemY += 20;
        });

        // Save
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "travel_map.png";
        a.click();
      });
    };
    img.src = url;
  };

  return (
    <div className="w-full h-full relative bg-slate-100 rounded-xl overflow-hidden border border-slate-200" ref={containerRef}>
      {!geoJson && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-slate-50">
          <span className="text-slate-400 animate-pulse">지도 데이터를 불러오는 중...</span>
        </div>
      )}

      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        style={{ backgroundColor: COLORS.SEA_BG, cursor: 'grab' }}
        className="active:cursor-grabbing"
      >
        <g transform={`translate(${transform.x},${transform.y}) scale(${transform.k})`}>
          {isDebugMode && (
            <path d={pathGenerator(graticule) || ''} fill="none" stroke={COLORS.TEXT_SUB} strokeWidth={0.5 / transform.k} opacity={0.2} />
          )}
          {geoJson && geoJson.features.map((feature: any, i: number) => (
            <path
              key={i}
              d={pathGenerator(feature) || ''}
              fill={COLORS.LAND_BG}
              stroke={COLORS.LAND_STROKE}
              strokeWidth={0.5 / transform.k}
            />
          ))}

          {/* Country Labels (Visible on Zoom) */}
          {transform.k > 1.5 && geoJson && geoJson.features.map((feature: any, i: number) => {
            const centroid = pathGenerator.centroid(feature);
            if (!centroid || isNaN(centroid[0])) return null;

            const engName = feature.properties.name;
            const korName = COUNTRY_NAMES_KO[engName];

            if (!korName) return null;

            return (
              <text
                key={`country-label-${i}`}
                x={centroid[0]}
                y={centroid[1]}
                textAnchor="middle"
                fill="#ADB5BD"
                fontSize={12 / transform.k}
                fontWeight="500"
                style={{ pointerEvents: 'none', textShadow: `0 0 ${2 / transform.k}px white` }}
                opacity={0.8}
              >
                {korName}
              </text>
            );
          })}

          {/* 1. Render Lines First (Bottom Layer) */}
          {links.map((link, i) => {
            if (link.type === 'TRAIN') {
              return (
                <g key={`link-path-${i}`}>
                  {/* Train: Rail Track Style (Black/White) */}
                  <path d={link.path} fill="none" stroke="black" strokeWidth={5 / transform.k} strokeLinecap="round" />
                  <path d={link.path} fill="none" stroke="white" strokeWidth={3 / transform.k} strokeDasharray={`${5 / transform.k},${5 / transform.k}`} strokeLinecap="butt" />
                </g>
              );
            }

            return (
              <g key={`link-path-${i}`}>
                {/* Halo for visibility */}
                <path d={link.path} fill="none" stroke="white" strokeWidth={4 / transform.k} opacity={0.6} />

                {/* Main Line */}
                <path
                  d={link.path}
                  fill="none"
                  stroke={COLORS[link.type as keyof typeof COLORS] || COLORS.AIR}
                  strokeWidth={link.type === 'SHIP' ? 3 / transform.k : 2 / transform.k}
                  strokeDasharray={
                    link.type === 'AIR' ? `${4 / transform.k},${4 / transform.k}` :
                      link.type === 'SHIP' ? `${0.1 / transform.k},${6 / transform.k}` : // Round Dots
                        'none'
                  }
                  strokeLinecap={link.type === 'SHIP' ? "round" : "round"}
                />
              </g>
            );
          })}

          {/* 2. Render Duration Labels (Middle Layer) */}
          {links.map((link, i) => {
            const fontSize = 12 / transform.k;
            const baseTextWidth = getEstimatedTextWidth(link.duration || '');
            const rectWidth = (baseTextWidth + 16) / transform.k;
            const rectHeight = 20 / transform.k;

            // Calculate distance moved
            const dx = link.labelX - link.midX;
            const dy = link.labelY - link.midY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const showLeader = dist > 10 / transform.k;

            return (
              <g key={`link-label-${i}`}>
                {/* Leader Line for Duration Label (Conditional) */}
                {showLeader && (
                  <line
                    x1={link.midX} y1={link.midY}
                    x2={link.labelX} y2={link.labelY}
                    stroke={COLORS.TEXT_SUB}
                    strokeWidth={0.5 / transform.k}
                    opacity={0.5}
                  />
                )}

                {/* Label Group */}
                <g transform={`translate(${link.labelX}, ${link.labelY})`}>
                  <rect
                    x={-rectWidth / 2} y={-rectHeight / 2}
                    width={rectWidth} height={rectHeight}
                    rx={6 / transform.k}
                    fill="white"
                    stroke={COLORS.TEXT_SUB}
                    strokeWidth={0.5 / transform.k}
                  />
                  <text
                    y={fontSize * 0.35}
                    textAnchor="middle"
                    fontSize={fontSize}
                    fontWeight="bold"
                    fill={COLORS.TEXT_MAIN}
                    stroke="white"
                    strokeWidth={3 / transform.k}
                    paintOrder="stroke"
                  >
                    {link.duration}
                  </text>
                </g>
              </g>
            );
          })}

          {/* 3. Render Nodes (Top Layer) */}
          {nodes.map((node, i) => {
            // Calculate direction from marker to simulated label position
            const dx = node.labelX - node.ox;
            const dy = node.labelY - node.oy;
            const simDist = Math.sqrt(dx * dx + dy * dy);

            // Dynamic Screen Distance based on Angle
            // If vertical (ratio ~ 1), we can be closer (text height is small).
            // If horizontal (ratio ~ 0), we need more space (text width is large).
            let screenDist = 25;
            if (simDist > 0.001) {
              const ratio = Math.abs(dy) / simDist; // 1.0 = Vertical, 0.0 = Horizontal
              screenDist = 45 - (20 * ratio); // Range: 25px (Vertical) to 45px (Horizontal)
            }

            const renderDist = screenDist / transform.k;

            let finalX = node.labelX;
            let finalY = node.labelY;

            if (simDist > 0.001) {
              finalX = node.ox + (dx / simDist) * renderDist;
              finalY = node.oy + (dy / simDist) * renderDist;
            } else {
              // Fallback: Place just above
              finalX = node.ox;
              finalY = node.oy - (25 / transform.k);
            }

            return (
              <g key={`node-${i}`}>
                {/* Removed Leader Line for City Nodes */}
                <circle cx={node.ox} cy={node.oy} r={6 / transform.k} fill="white" stroke={COLORS.AIR} strokeWidth={2 / transform.k} />
                <g transform={`translate(${finalX}, ${finalY})`}>
                  {/* Badge (Top) */}
                  {node.badgeType !== 'STAY' && (
                    <g transform={`translate(0, ${-20 / transform.k})`}>
                      <rect
                        x={-18 / transform.k} y={-10 / transform.k}
                        width={36 / transform.k} height={20 / transform.k}
                        rx={4 / transform.k}
                        fill={COLORS[node.badgeType === 'IN' ? 'BADGE_IN_BG' : node.badgeType === 'OUT' ? 'BADGE_OUT_BG' : 'BADGE_BOTH_BG']}
                      />
                      <text
                        y={4 / transform.k}
                        textAnchor="middle"
                        fontSize={10 / transform.k}
                        fontWeight="bold"
                        fill={COLORS[node.badgeType === 'IN' ? 'BADGE_IN_TEXT' : node.badgeType === 'OUT' ? 'BADGE_OUT_TEXT' : 'BADGE_BOTH_TEXT']}
                      >
                        {node.badgeType}
                      </text>
                    </g>
                  )}

                  {/* City Name (Korean) - Middle */}
                  <text
                    y={0}
                    textAnchor="middle"
                    fontSize={14 / transform.k}
                    fontWeight="bold"
                    fill={COLORS.TEXT_MAIN}
                    stroke="white"
                    strokeWidth={3 / transform.k}
                    paintOrder="stroke"
                  >
                    {node.cityNameKor}
                  </text>

                  {/* City Name (English) - Bottom */}
                  <text
                    y={12 / transform.k}
                    textAnchor="middle"
                    fontSize={10 / transform.k}
                    fontWeight="normal"
                    fill={COLORS.TEXT_SUB}
                    stroke="white"
                    strokeWidth={3 / transform.k}
                    paintOrder="stroke"
                  >
                    {node.cityNameEn}
                  </text>
                </g>
              </g>
            );
          })}

          {isDebugMode && REFERENCE_POINTS.map((pt, i) => {
            const [x, y] = projection([pt.lng, pt.lat]) || [0, 0];
            const size = 10 / transform.k;
            return (
              <g key={`ref-${i}`} transform={`translate(${x}, ${y})`} style={{ pointerEvents: 'none' }}>
                <line x1={-size} y1={0} x2={size} y2={0} stroke="red" strokeWidth={1 / transform.k} />
                <line x1={0} y1={-size} x2={0} y2={size} stroke="red" strokeWidth={1 / transform.k} />
                <text y={size + 5 / transform.k} fill="red" fontSize={8 / transform.k} textAnchor="middle" style={{ textShadow: '0 0 2px white' }}>{pt.name}</text>
              </g>
            );
          })}
        </g>
      </svg>

      <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
        <button
          onClick={() => {
            if (svgRef.current && zoomBehaviorRef.current) {
              const t = zoomIdentity.translate(initialTransform.x, initialTransform.y).scale(initialTransform.k);
              (d3Select(svgRef.current) as any)
                .transition()
                .duration(750)
                .call(zoomBehaviorRef.current.transform, t);
            }
          }}
          className="w-12 h-12 bg-white/80 backdrop-blur rounded-full shadow-sm border border-white flex items-center justify-center mb-2 cursor-pointer hover:bg-slate-50 transition-colors"
          title="지도 초기화"
        >
          <Compass size={32} className="text-slate-700" strokeWidth={1.5} />
        </button>
        <button
          onClick={() => setIsDebugMode(!isDebugMode)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg shadow-sm border transition text-xs font-medium ${isDebugMode ? 'bg-red-50 text-red-600 border-red-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
        >
          <Crosshair size={14} />
          {isDebugMode ? '검증 끄기' : '검증'}
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          <Download size={16} />
          이미지 저장
        </button>
      </div>

      <div className={`absolute bottom-4 left-4 transition-all duration-300 ${isMiniMapOpen ? 'w-64 h-32' : 'w-10 h-10'} bg-white rounded-xl shadow-xl border-4 border-white overflow-hidden z-10`}>
        {isMiniMapOpen ? (
          <div className="relative w-full h-full" style={{ backgroundColor: COLORS.SEA_BG }}>
            <button onClick={() => setIsMiniMapOpen(false)} className="absolute top-1 right-1 bg-white/50 p-1 rounded hover:bg-white text-slate-600 z-20"><Minimize2 size={12} /></button>
            <svg id="minimap-svg" width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
              {geoJson && geoJson.features.map((feature: any, i: number) => (
                <path
                  key={i}
                  d={minimapPath(feature) || ''}
                  fill={COLORS.LAND_BG}
                  stroke="none"
                />
              ))}
              {viewportRect && (
                <rect
                  x={viewportRect.x}
                  y={viewportRect.y}
                  width={viewportRect.width}
                  height={viewportRect.height}
                  fill="none"
                  stroke="red"
                  strokeWidth="2"
                />
              )}
            </svg>
            <div className="absolute bottom-1 right-2 text-[8px] font-bold text-slate-500 bg-white/50 px-1 rounded">WORLD VIEW</div>
          </div>
        ) : (
          <button onClick={() => setIsMiniMapOpen(true)} className="w-full h-full flex items-center justify-center bg-blue-100 hover:bg-blue-200 text-blue-600 transition"><Globe size={20} /></button>
        )}
      </div>

      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-4 rounded-xl border border-slate-200 shadow-sm text-xs z-10">
        <h4 className="font-bold text-slate-500 mb-2 uppercase text-[10px]">이동수단 범례</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2"><Plane size={14} className="text-[#228BE6]" /><span className="w-8 border-t-2 border-dashed border-[#228BE6]"></span><span className="text-slate-600">항공 (Air)</span></div>

          <div className="flex items-center gap-2">
            <Train size={14} className="text-black" />
            <div className="relative w-8 h-1.5 flex items-center">
              <div className="absolute inset-x-0 h-[3px] bg-black rounded-full top-1/2 -translate-y-1/2"></div>
              <div className="absolute inset-x-0 border-t-[2px] border-dashed border-white top-1/2 -translate-y-1/2"></div>
            </div>
            <span className="text-slate-600">기차 (Train)</span>
          </div>

          <div className="flex items-center gap-2"><Bus size={14} className="text-[#40C057]" /><span className="w-8 border-t-2 border-solid border-[#40C057]"></span><span className="text-slate-600">버스 (Bus)</span></div>

          <div className="flex items-center gap-2">
            <Ship size={14} className="text-[#7048E8]" />
            <span className="w-8 border-t-[3px] border-dotted border-[#7048E8]"></span>
            <span className="text-slate-600">선박 (Ship)</span>
          </div>

          <div className="flex items-center gap-2"><Footprints size={14} className="text-[#FD7E14]" /><span className="w-8 border-t-2 border-dotted border-[#FD7E14]"></span><span className="text-slate-600">도보 (Walk)</span></div>
        </div>
      </div>
    </div>
  );
};

export default SchematicMap;
