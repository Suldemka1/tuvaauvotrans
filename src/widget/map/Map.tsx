'use client'

import { load } from "@2gis/mapgl";
import { FC, useContext, useEffect } from "react";
import { MapWrapper } from "./MapWrapper";
// @ts-ignore
import * as mapgl from "@/types/TwoGis"
import { MapContext } from "@/providers/MapProvider";

type TwoGisMapProps = {
    center: [number, number]
}

export const TwoGisMap: FC<TwoGisMapProps> = ({ center }) => {
    const { mapInstance, setMapInstance } = useContext(MapContext)
    const setup = async () => {
        const mapglAPI = await load();

        const map = new mapglAPI.Map('map-container', {
            center: center,
            zoom: 10,

            key: process.env.NEXT_PUBLIC_TWO_GIS_API_KEY,
        });

        const marker = new mapglAPI.Marker(map, {
            coordinates: [center ? center[0] : 93.43, center ? center[1] : 51.49]
        })

        return map;
    }

    useEffect(() => {
        let map: mapgl.Map | undefined = undefined;

        setup().then((mapInstance) => {
            map = mapInstance

            setMapInstance(mapInstance)
        })

        // Удаляем карту при размонтировании компонента
        return () => map && map.destroy();
    }, []);

    return (
        <div style={{ width: '100%', height: 400 }}>
            <MapWrapper />
        </div>
    );
};