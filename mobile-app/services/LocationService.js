import * as Location from 'expo-location';
import SocketService from './SocketService';
import AsyncStorage from '@react-native-async-storage/async-storage';

class LocationService {
    subscriber = null;

    async startTracking(incidentId, role) {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                console.error('Location permission not granted');
                return;
            }

            const userDataStr = await AsyncStorage.getItem('userData');
            const userData = userDataStr ? JSON.parse(userDataStr) : null;
            const userId = userData?._id;

            if (!userId) {
                console.error('UserId not found in storage, cannot start tracking');
                return;
            }

            // Stop any existing tracking
            this.stopTracking();

            // Start watching position
            this.subscriber = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    distanceInterval: 10, // Update every 10 meters
                    timeInterval: 5000,    // OR every 5 seconds
                },
                (location) => {
                    const { latitude, longitude } = location.coords;
                    
                    // Emit to server
                    SocketService.emit('update_location', {
                        incidentId,
                        userId,
                        role,
                        latitude,
                        longitude
                    });
                }
            );

            console.log(`Started tracking for incident: ${incidentId} as ${role}`);
        } catch (error) {
            console.error('Error starting location tracking:', error);
        }
    }

    stopTracking() {
        if (this.subscriber) {
            this.subscriber.remove();
            this.subscriber = null;
            console.log('Stopped location tracking');
        }
    }
}

export default new LocationService();
