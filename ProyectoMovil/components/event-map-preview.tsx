import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

import { useAppColors } from "@/src/context/theme-context";
import { openInGoogleMaps } from "@/src/utils/maps";
import type { EventItem } from "@/src/types";

interface EventMapPreviewProps {
  event: EventItem;
}

export function EventMapPreview({ event }: EventMapPreviewProps) {
  const colors = useAppColors();
  const styles = getStyles(colors);

  if (event.latitude == null || event.longitude == null) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.infoTitle}>📍 Ubicación</Text>
        <Text style={styles.infoValue}>{event.address}</Text>
        <Pressable
          style={styles.mapsButton}
          onPress={() => openInGoogleMaps(undefined, undefined, event.address)}
        >
          <Text style={styles.mapsButtonText}>Abrir en Google Maps</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.infoTitle}>📍 Ubicación</Text>
      <Text style={styles.infoValue}>
        {event.address} • {event.city}
      </Text>
      <MapView
        style={styles.map}
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        region={{
          latitude: event.latitude,
          longitude: event.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Marker
          coordinate={{ latitude: event.latitude, longitude: event.longitude }}
          title={event.title}
          description={event.address}
        />
      </MapView>
      <Pressable
        style={styles.mapsButton}
        onPress={() =>
          openInGoogleMaps(event.latitude, event.longitude, event.address)
        }
      >
        <Text style={styles.mapsButtonText}>Cómo llegar · Google Maps</Text>
      </Pressable>
    </View>
  );
}

const getStyles = (
  colors: typeof import("@/constants/theme").AppThemeColors.light,
) =>
  StyleSheet.create({
    container: { marginTop: 12 },
    fallback: {
      backgroundColor: colors.background,
      borderRadius: 14,
      marginTop: 12,
      padding: 14,
    },
    infoTitle: { color: colors.primary, fontSize: 14, fontWeight: "700" },
    infoValue: { color: colors.secondaryText, fontSize: 13, marginTop: 4 },
    map: {
      height: 160,
      borderRadius: 14,
      marginTop: 10,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    mapsButton: {
      marginTop: 10,
      backgroundColor: colors.accent,
      borderRadius: 999,
      paddingVertical: 12,
      alignItems: "center",
    },
    mapsButtonText: { color: "#fff", fontWeight: "800", fontSize: 14 },
  });
