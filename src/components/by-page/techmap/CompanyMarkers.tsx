import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMap } from '@vis.gl/react-google-maps';
import { logoURL, type Company } from './companies';

const MARKER_SIZE=40;
/** From this zoom on, every marker is shown. Before it, those that would overlap are hidden until zooming in. */
const SHOW_ALL_ZOOM=16;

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
    const latest=useRef({ companies, selectedId });
    latest.current={ companies, selectedId };

    useEffect(()=>{
        if (!map) return;
        const view=new google.maps.OverlayView();
        const div=document.createElement('div');

        view.onAdd=()=>{
            view.getPanes()!.overlayMouseTarget.appendChild(div);
            setContainer(div);
        };
        view.onRemove=()=>div.remove();
        view.draw=()=>{
            const projection=view.getProjection();
            if (!projection) return;
            const { companies, selectedId }=latest.current;
            const showAll=(map.getZoom() ?? 0)>=SHOW_ALL_ZOOM;
            const placed: { x: number; y: number }[]=[];

            // The selected company goes first so that it is never hidden, then headquarters
            const priority=(company: Company)=>company.id===selectedId ? 0 : company.isHeadquarters ? 1 : 2;
            for (const company of [...companies].sort((a, b)=>priority(a)-priority(b))) {
                const marker=markers.current.get(company.id);
                const point=projection.fromLatLngToDivPixel(new google.maps.LatLng(company.lat, company.lng));
                if (!marker || !point) continue;

                const overlaps=()=>placed.some(other=>Math.abs(other.x-point.x)<MARKER_SIZE && Math.abs(other.y-point.y)<MARKER_SIZE);
                if (showAll) //companies in the same building go side by side
                    while (overlaps()) point.x+=MARKER_SIZE+4;

                const isHidden=overlaps();
                marker.style.visibility=isHidden ? 'hidden' : 'visible';
                marker.style.left=`${point.x-MARKER_SIZE/2}px`;
                marker.style.top=`${point.y-MARKER_SIZE/2}px`;
                if (!isHidden) placed.push({ x: point.x, y: point.y });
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
    }, [container, companies, selectedId]);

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
            title={company.name}
            aria-label={`${company.name}${isVisited ? ' (visited)' : ''}`}
            onClick={()=>onSelect(company)}
            className={`unstyled absolute p-0 rounded-lg bg-white transition-transform hover:scale-110 hover:z-10 ${isSelected ? 'scale-125 z-20' : ''}`}
            style={{
                visibility: 'hidden', //until it is positioned
                width: MARKER_SIZE,
                height: MARKER_SIZE,
                border: `4px ${company.isHeadquarters ? 'solid' : 'dashed'} ${color}`
            }}
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoURL(company)} alt='' className='w-full h-full rounded object-contain' />
            {isVisited && <span aria-hidden className='absolute -top-3 -right-3 w-5 h-5 rounded-full text-white text-xs leading-5 text-center' style={{ backgroundColor: color }}>✓</span>}
        </button>;
    }), container);
}
