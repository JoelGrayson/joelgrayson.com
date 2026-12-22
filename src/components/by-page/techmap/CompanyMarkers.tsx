import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMap } from '@vis.gl/react-google-maps';
import { logoURL, type Company } from './companies';

/** From this zoom on, companies in the same building go side by side. Before it, markers can overlap. */
const SIDE_BY_SIDE_ZOOM=16;
/** How far the pointer can move for it to still be a click instead of dragging the map */
const CLICK_DISTANCE=5;

/** Every company is always shown, so markers get smaller when zooming out to overlap less. */
function markerSize(zoom: number) {
    return Math.min(40, Math.max(22, 40-(14-zoom)*6));
}

/** Draws the logos on the map. AdvancedMarker isn't used because it requires creating a map ID in Google Cloud. */
export default function CompanyMarkers({ companies, visitedIds, selectedId, onSelect }: {
    companies: Company[];
    visitedIds: Set<string>;
    selectedId?: string;
    onSelect: (company: Company)=>void;
}) {
    const map=useMap();
    const [container, setContainer]=useState<HTMLElement | null>(null);
    const overlay=useRef<google.maps.OverlayView | null>(null);
    const markers=useRef(new Map<string, HTMLButtonElement>());
    const pointerDown=useRef({ x: 0, y: 0 });
    const latest=useRef(companies);
    latest.current=companies;

    useEffect(()=>{
        if (!map) return;
        const view=new google.maps.OverlayView();
        const div=document.createElement('div');
        // Otherwise, clicking a marker also clicks the map, which closes the details right after they open
        google.maps.OverlayView.preventMapHitsFrom(div);

        view.onAdd=()=>{
            view.getPanes()!.overlayMouseTarget.appendChild(div);
            setContainer(div);
        };
        view.onRemove=()=>div.remove();
        view.draw=()=>{
            const projection=view.getProjection();
            if (!projection) return;
            const zoom=map.getZoom() ?? 0;
            const size=markerSize(zoom);
            div.style.setProperty('--marker-size', `${size}px`);
            const placed: { x: number; y: number }[]=[];

            for (const company of latest.current) {
                const marker=markers.current.get(company.id);
                const point=projection.fromLatLngToDivPixel(new google.maps.LatLng(company.lat, company.lng));
                if (!marker || !point) continue;

                if (zoom>=SIDE_BY_SIDE_ZOOM)
                    while (placed.some(other=>Math.abs(other.x-point.x)<size && Math.abs(other.y-point.y)<size))
                        point.x+=size+4;

                marker.style.visibility='visible';
                marker.style.left=`${point.x-size/2}px`;
                marker.style.top=`${point.y-size/2}px`;
                placed.push({ x: point.x, y: point.y });
            }
        };

        view.setMap(map);
        overlay.current=view;
        return ()=>{
            view.setMap(null);
            overlay.current=null;
            setContainer(null);
        };
    }, [map]);

    // Reposition when the markers change
    useEffect(()=>{
        if (container) overlay.current?.draw();
    }, [container, companies]);

    if (!container) return null;
    return createPortal(companies.map(company=>{
        const isVisited=visitedIds.has(company.id);
        const isSelected=company.id===selectedId;
        const color=isVisited ? '#0FB80F' : '#F9C44D'; //same colors as the iOS app

        return <button
            key={company.id}
            ref={element=>{
                if (element) markers.current.set(company.id, element);
                else markers.current.delete(company.id);
            }}
            type='button'
            aria-label={`${company.name}${isVisited ? ' (visited)' : ''}`}
            onPointerDown={e=>{ pointerDown.current={ x: e.clientX, y: e.clientY }; }}
            onClick={e=>{
                const isKeyboard=e.detail===0;
                const distance=Math.hypot(e.clientX-pointerDown.current.x, e.clientY-pointerDown.current.y);
                if (isKeyboard || distance<=CLICK_DISTANCE) onSelect(company);
            }}
            className={`
                unstyled group absolute p-0 rounded-[20%] bg-white cursor-pointer transition-transform
                hover:scale-125 hover:z-30 focus-visible:z-30
                ${isSelected ? 'scale-125 z-20' : company.isHeadquarters ? 'z-10' : ''}
            `}
            style={{
                visibility: 'hidden', //until it is positioned
                width: 'var(--marker-size)',
                height: 'var(--marker-size)',
                fontSize: 'var(--marker-size)',
                border: `0.1em ${company.isHeadquarters ? 'solid' : 'dashed'} ${color}`
            }}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoURL(company)} alt='' draggable={false} className='block w-full h-full rounded-[12%] object-contain' />
            {isVisited && <span aria-hidden className='absolute -top-[0.6em] -right-[0.6em] w-[1.25em] h-[1.25em] rounded-full text-white text-[0.4em] leading-[1.25em] text-center' style={{ backgroundColor: color }}>✓</span>}
            <span aria-hidden className='
                hidden group-hover:block group-focus-visible:block absolute top-full left-1/2 -translate-x-1/2 mt-1
                px-2 py-0.5 rounded bg-black/80 text-white text-xs whitespace-nowrap pointer-events-none
            '>{company.name}</span>
        </button>;
    }), container);
}
