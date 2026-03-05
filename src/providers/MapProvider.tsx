'use client'

import { Map } from "@2gis/mapgl/types";
import React, { ReactNode, useState } from "react";

type MapContextProps = {
    mapInstance: Map | undefined;
    setMapInstance: React.Dispatch<Map>
}

const MapContext = React.createContext<MapContextProps>({
    mapInstance: undefined,
    setMapInstance: () => { }
});
const MapProvider = (props: { children: ReactNode }) => {
    const [mapInstance, setMapInstance] = useState<Map>();

    return (
        <MapContext.Provider value={{ mapInstance, setMapInstance }}>
            {props.children}
        </MapContext.Provider>
    );
};

export { MapProvider, MapContext }