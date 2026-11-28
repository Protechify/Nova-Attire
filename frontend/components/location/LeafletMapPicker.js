import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { LEAFLET_CSS, LEAFLET_JS } from '../../assets/leaflet/leafletCode';
import { SERVICE_CENTER, SERVICE_CENTER_NAME, SERVICE_RADIUS_KM } from '../../services/locationValidation';

export function createMapHtml(initialLatitude, initialLongitude) {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <style>
${LEAFLET_CSS}
    </style>
    <style>
      html,
      body,
      #map {
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
      }

      body {
        position: relative;
        overflow: hidden;
        background: #eef3f4;
      }

      #nova-center-pin {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        pointer-events: none;
        z-index: 1000;
      }

      .nova-pin-svg {
        display: flex;
        filter: drop-shadow(0 3px 3px rgba(0, 0, 0, 0.32));
      }

      .leaflet-control-attribution {
        font-size: 9px;
        background: rgba(255, 255, 255, 0.82);
      }
    </style>
  </head>
  <body>
    <div id="map"></div>

    <div id="nova-center-pin">
      <div class="nova-pin-svg">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="46"
          height="56"
          viewBox="0 0 44 56"
        >
          <path
            d="M22 1.5C10.7 1.5 1.5 10.7 1.5 22c0 14.9 18.1 31.1 19.6 32.7a1.7 1.7 0 0 0 1.8 0C24.4 53.1 42.5 36.9 42.5 22 42.5 10.7 33.3 1.5 22 1.5z"
            fill="#D4A33D"
            stroke="#16313D"
            stroke-width="2.6"
            stroke-linejoin="round"
          />
          <circle cx="22" cy="21.5" r="7.6" fill="#FFFDF7" stroke="#16313D" stroke-width="2" />
        </svg>
      </div>
    </div>

    <script>
${LEAFLET_JS}
    </script>
    <script>
      var defaultCenter = [${initialLatitude}, ${initialLongitude}];
      var map = L.map('map', {
        zoomControl: true,
        attributionControl: true
      }).setView(defaultCenter, 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      var serviceCenter = [${SERVICE_CENTER.latitude}, ${SERVICE_CENTER.longitude}];
      L.circle(serviceCenter, {
        radius: ${SERVICE_RADIUS_KM * 1000},
        color: '#D4A33D',
        weight: 2,
        fillColor: '#D4A33D',
        fillOpacity: 0.08
      }).addTo(map);
      L.circleMarker(serviceCenter, { radius: 6, color: '#4A1D8C', fillColor: '#D9A63C', fillOpacity: 1 })
        .addTo(map).bindTooltip(${JSON.stringify(SERVICE_CENTER_NAME)}, { permanent: true, direction: 'top' });

      function sendLocation(latlng) {
        if (!window.ReactNativeWebView) {
          return;
        }

        window.ReactNativeWebView.postMessage(
          JSON.stringify({
            type: 'locationSelected',
            latitude: latlng.lat,
            longitude: latlng.lng
          })
        );
      }

      var userDragged = false;
      map.on('dragstart', function () { userDragged = true; });
      map.on('moveend', function () {
        if (userDragged) { userDragged = false; sendLocation(map.getCenter()); }
      });

      map.on('click', function (event) {
        map.setView(event.latlng, Math.max(map.getZoom(), 15), {
          animate: true
        });
        sendLocation(event.latlng);
      });

      function handleMessage(event) {
        var payload = event.data;

        try {
          var message = JSON.parse(payload);

          if (message.type === 'setLocation') {
            var target = [message.latitude, message.longitude];
            map.setView(target, Math.max(map.getZoom(), 15));
          }
        } catch (error) {
          // Ignore malformed messages from React Native.
        }
      }

      document.addEventListener('message', handleMessage);
      window.addEventListener('message', handleMessage);

      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(
          JSON.stringify({ type: 'mapReady' })
        );

      }
    </script>
  </body>
</html>`;
}

export default function LeafletMapPicker({
  height = 320,
  selectedLocation,
  resetToken = 0,
  onLocationChange,
}) {
  const webViewRef = useRef(null);
  const onLocationChangeRef = useRef(onLocationChange);
  const [isReady, setIsReady] = useState(false);

  const initialLatitude = selectedLocation?.latitude ?? SERVICE_CENTER.latitude;
  const initialLongitude = selectedLocation?.longitude ?? SERVICE_CENTER.longitude;

  const html = useMemo(
    () => createMapHtml(initialLatitude, initialLongitude),
    // The map HTML is intentionally created once for the current screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!isReady || !selectedLocation || !webViewRef.current) {
      return;
    }

    webViewRef.current.postMessage(
      JSON.stringify({
        type: 'setLocation',
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      }),
    );
  }, [
    isReady,
    resetToken,
    selectedLocation?.latitude,
    selectedLocation?.longitude,
  ]);

  const handleMessage = (event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);

      if (message.type === 'mapReady') {
        setIsReady(true);
        return;
      }

      if (
        message.type === 'locationSelected' &&
        typeof message.latitude === 'number' &&
        typeof message.longitude === 'number'
      ) {
        onLocationChangeRef.current?.({
          latitude: message.latitude,
          longitude: message.longitude,
        });
      }
    } catch (error) {
      // Ignore malformed WebView messages.
    }
  };

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        ref={webViewRef}
        source={{ html }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        onMessage={handleMessage}
        onLoadEnd={() => setIsReady(true)}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECE5D8',
    backgroundColor: '#EEF3F4',
  },
  webview: {
    flex: 1,
    backgroundColor: '#EEF3F4',
  },
});
