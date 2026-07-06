import * as Location from "expo-location";
import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, type Region } from "react-native-maps";

import { useAppColors } from "@/src/context/theme-context";
import { MANTA_DEFAULT } from "@/src/utils/maps";

export interface EventLocationValue {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
}

interface EventLocationPickerProps {
  value: EventLocationValue | null;
  onChange: (value: EventLocationValue) => void;
}

export function EventLocationPicker({ value, onChange }: EventLocationPickerProps) {
  const colors = useAppColors();
  const styles = getStyles(colors);
  const [loading, setLoading] = useState(false);

  const region: Region = {
    latitude: value?.latitude ?? MANTA_DEFAULT.latitude,
    longitude: value?.longitude ?? MANTA_DEFAULT.longitude,
    latitudeDelta: MANTA_DEFAULT.latitudeDelta,
    longitudeDelta: MANTA_DEFAULT.longitudeDelta,
  };

  const updateFromCoords = async (latitude: number, longitude: number) => {
    let address = value?.address ?? "";
    let city = value?.city ?? "Manta";
    try {
      const places = await Location.reverseGeocodeAsync({ latitude, longitude });
      const place = places[0];
      if (place) {
        address = [place.street, place.name, place.district]
          .filter(Boolean)
          .join(", ");
        city = place.city ?? place.subregion ?? "Manta";
      }
    } catch {
      address = address || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    }
    onChange({ latitude, longitude, address, city });
  };

  const useCurrentLocation = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Activa la ubicación para marcar el evento.");
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      await updateFromCoords(position.coords.latitude, position.coords.longitude);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <Pressable style={styles.actionButton} onPress={useCurrentLocation} disabled={loading}>
          <Text style={styles.actionText}>
            {loading ? "Obteniendo..." : "📍 Usar mi ubicación"}
          </Text>
        </Pressable>
      </View>

      <MapView
        style={styles.map}
        region={region}
        onPress={(event) =>
          updateFromCoords(
            event.nativeEvent.coordinate.latitude,
            event.nativeEvent.coordinate.longitude,
          )
        }
      >
        {value ? (
          <Marker
            coordinate={{ latitude: value.latitude, longitude: value.longitude }}
            draggable
            onDragEnd={(event) =>
              updateFromCoords(
                event.nativeEvent.coordinate.latitude,
                event.nativeEvent.coordinate.longitude,
              )
            }
          />
        ) : null}
      </MapView>

      <Text style={styles.hint}>
        Toca el mapa o arrastra el pin para ubicar el evento con precisión.
      </Text>
      {value ? (
        <Text style={styles.address}>
          {value.address} • {value.city}
        </Text>
      ) : null}
    </View>
  );
}

const getStyles = (
  colors: typeof import("@/constants/theme").AppThemeColors.light,
) =>
  StyleSheet.create({
    container: { marginBottom: 12 },
    actions: { marginBottom: 10 },
    actionButton: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 12,
      paddingVertical: 12,
      alignItems: "center",
    },
    actionText: { color: colors.accent, fontWeight: "700" },
    map: {
      height: 200,
      borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    hint: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 8,
      lineHeight: 18,
    },
    address: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: "600",
      marginTop: 6,
    },
  });
