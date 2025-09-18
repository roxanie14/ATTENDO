// CameraView.js
import React, { useState, useRef, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';

export default function CameraView() {
  const [hasPermission, setHasPermission] = useState(null);
  const [mediaPermission, setMediaPermission] = useState(null);
  const [type, setType] = useState(Camera.Constants.Type.back);
  const cameraRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');

      const media = await MediaLibrary.requestPermissionsAsync();
      setMediaPermission(media.granted);
    })();
  }, []);

  if (hasPermission === null) return <View><Text>Loading...</Text></View>;
  if (hasPermission === false)
    return (
      <View style={styles.container}>
        <Text>No access to camera</Text>
      </View>
    );

  const takePhoto = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (mediaPermission) {
        await MediaLibrary.saveToLibraryAsync(photo.uri);
        Alert.alert('Photo saved!');
      }
    }
  };

  return (
    <View style={styles.container}>
      <Camera style={styles.camera} type={type} ref={cameraRef} />
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.flipButton}
          onPress={() =>
            setType(
              type === Camera.Constants.Type.back
                ? Camera.Constants.Type.front
                : Camera.Constants.Type.back
            )
          }
        >
          <Text style={styles.flipText}>Flip</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.shutterButton} onPress={takePhoto} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },
  controls: {
    position: 'absolute',
    bottom: 30,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  flipButton: { backgroundColor: 'rgba(0,0,0,0.5)', padding: 10, borderRadius: 40 },
  flipText: { color: '#fff', fontSize: 16 },
  shutterButton: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#ff4444' },
});
