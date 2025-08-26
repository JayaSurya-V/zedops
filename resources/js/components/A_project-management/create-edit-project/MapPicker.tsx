import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Location {
	lat: number;
	lng: number;
	address: string;
}

interface Props {
	onLocationSelect: (location: Location) => void;
}

// Default marker icon fix for leaflet
const markerIcon = new L.Icon({
	iconUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png',
	iconSize: [25, 41],
	iconAnchor: [12, 41],
});

const LocationMarker: React.FC<{ onLocationSelect: (loc: Location) => void }> = ({ onLocationSelect }) => {
	const [position, setPosition] = useState<[number, number] | null>(null);

	useMapEvents({
		click: async e => {
			const { lat, lng } = e.latlng;
			setPosition([lat, lng]);

			const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
			const data = await response.json();
			const address = data?.display_name ?? 'Address not found';

			onLocationSelect({ lat, lng, address });
		},
	});

	return position ? <Marker position={position} icon={markerIcon} /> : null;
};

const OSMPlacePicker: React.FC<Props> = ({ onLocationSelect }) => {
	return (
		<div className='h-[400px] w-full overflow-hidden rounded border'>
			<MapContainer
				center={[20.5937, 78.9629]} // Default India center
				zoom={5}
				className='h-full w-full'
				style={{ height: '100%', width: '100%' }}
			>
				<TileLayer
					url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
					attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
				/>
				<LocationMarker onLocationSelect={onLocationSelect} />
			</MapContainer>
		</div>
	);
};

export default OSMPlacePicker;
